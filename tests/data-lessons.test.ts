import { readFileSync } from "node:fs"

import { describe, expect, it } from "vitest"

import { requestSource } from "@/lib/async/request-source"
import { jsonKeys, keyLines } from "@/lib/json/link-lines"
import { fetchVerify } from "@/lib/scenario/fetch-verify"
import { modelScenario, type ModelData } from "@/lib/scenario/model"
import { emptyFetch, type FetchState } from "@/lib/scenario/model-states"
import { replaySource, storageScenario } from "@/lib/scenario/storage"
import { demoDiff, emptySnapshot, expireCookie, readCookies, readDemo, removeDemoKeys } from "@/lib/storage/demo"

import { cesty, json, uspech, xml } from "../content/04-javascript/05-fetch.steps"
import { blokovanie, zapisy } from "../content/04-javascript/05-fetch.styly.steps"
import { server, uloziska } from "../content/04-javascript/06-uloziska.steps"

/** Náhrada `Storage` v pamäti. */
function store(entries: Record<string, string>) {
  const map = new Map(Object.entries(entries))
  return {
    map,
    get length() {
      return map.size
    },
    key: (i: number) => [...map.keys()][i] ?? null,
    getItem: (key: string) => map.get(key) ?? null,
    removeItem: (key: string) => void map.delete(key),
  }
}

describe("úložisko ukážok", () => {
  const foreign = { theme: "dark", "webte:code-tab": "css", "webte-demo:a": "x" }

  it("číta iba kľúče a cookies s predponou", () => {
    const snapshot = readDemo(store(foreign), store({ cudzi: "1" }), "cudzia=1; webte-demo:n=áno")
    expect(snapshot.local).toEqual([{ key: "webte-demo:a", value: "x", size: 13 }])
    expect(snapshot.session).toEqual([])
    expect(snapshot.cookies).toEqual([{ key: "webte-demo:n", value: "áno", size: 16 }])
    expect(readCookies("")).toEqual([])
  })

  it("maže iba kľúče s predponou, prípadne iba vymenované", () => {
    const local = store({ ...foreign, "webte-demo:b": "y" })
    removeDemoKeys(local, ["webte-demo:b", "theme"])
    expect([...local.map.keys()]).toEqual(["theme", "webte:code-tab", "webte-demo:a"])
    removeDemoKeys(local)
    expect([...local.map.keys()]).toEqual(["theme", "webte:code-tab"])
    expect(expireCookie("webte-demo:n", ["/x/"])).toEqual(["webte-demo:n=; max-age=0", "webte-demo:n=; max-age=0; path=/x/"])
  })

  it("rozdiel snímok pomenuje pridané, zmenené a odstránené", () => {
    const entry = (key: string, value: string) => ({ key, value, size: 0 })
    const before = { ...emptySnapshot(), local: [entry("a", "1"), entry("b", "2")] }
    const after = { ...emptySnapshot(), local: [entry("a", "3")], cookies: [entry("c", "4")] }
    expect(demoDiff(before, after)).toEqual(['localStorage: ~ a: "1" → "3"', "localStorage: − b", 'cookies: + c = "4"'])
    expect(demoDiff(after, after)).toEqual([])
  })
})

describe("scény lekcií 4.5 a 4.6", () => {
  const scenes = [...cesty.map((c) => c.scenario), blokovanie, ...zapisy.map((z) => z.scenario), server]

  it.each(scenes.map((s, i) => [i, s] as const))("scéna %i má 4–9 krokov a riadky do 40 znakov", (_, scene) => {
    expect(scene.steps.length).toBeGreaterThanOrEqual(4)
    expect(scene.steps.length).toBeLessThanOrEqual(9)
    const own = scene.code.lines.filter((line) => !line.includes("/api/"))
    expect(own.filter((line) => line.length > 40)).toEqual([])
  })

  it("úložisko má 9 krokov, krátke riadky a zdroj zložený z krokov", () => {
    expect(uloziska.steps).toHaveLength(9)
    expect(uloziska.code.lines.filter((line) => line.length > 40)).toEqual([])
    expect(uloziska.source).toBe(uloziska.steps.map((s) => s.code).join("\n"))
    expect(replaySource(uloziska.steps, 1)).toBe(`${uloziska.steps[0].code}\n__mark()\n${uloziska.steps[1].code}`)
    expect(() => new Function(uloziska.source)).not.toThrow()
    for (const source of [server.source, ...zapisy.map((z) => z.scenario.source)]) {
      expect(() => new Function(source)).not.toThrow()
    }
  })

  it.each(cesty)("zobrazený kód vetvy $id dá to, čo tvrdia kroky", async ({ scenario }) => {
    expect(await scenario.verify!(scenario)).toEqual([])
  })

  it("verify odhalí nesprávne tvrdenie", async () => {
    const data = uspech as ModelData<FetchState>
    const problems = await fetchVerify({ status: 500, body: json })(data)
    expect(problems.join()).toContain("konzola")
    expect(problems.join()).toContain("zoznam v stránke")
  })

  it("chybný zápis scény zastaví build", () => {
    const step = { id: "a", title: "A", explain: "B", lines: [2], state: emptyFetch("/"), rows: ["r"] }
    expect(() => modelScenario({ view: "fetch", code: "1", empty: step.state, steps: [step] })).toThrow(/lines/)
    expect(() => storageScenario({ own: uloziska.own, steps: [] })).toThrow(/kroky/)
  })
})

describe("JSON, XML a skutočná požiadavka", () => {
  it("lekcia číta skutočné súbory a oba opisujú rovnaké dáta", () => {
    expect(json).toBe(readFileSync("public/api/data.json", "utf8"))
    expect(xml).toBe(readFileSync("public/api/data.xml", "utf8"))
    const values = JSON.parse(json).polozky.flatMap((p: object) => Object.values(p).map(String))
    for (const value of values) expect(xml).toContain(`>${value}<`)
  })

  it("kľúč označí riadky v oboch zápisoch", () => {
    expect(jsonKeys(json)).toEqual(["sklad", "polozky", "id", "nazov", "cena", "skladom"])
    const marked = keyLines(json, xml, "sklad")
    expect(marked.json).toHaveLength(1)
    expect(marked.xml).toHaveLength(1)
    expect(keyLines(json, xml, "nazov").xml).toHaveLength(3)
  })

  it("zdroj požiadavky obsahuje adresu a dá sa preložiť", () => {
    for (const api of ["fetch", "xhr"] as const) {
      const source = requestSource(api, "/zaklad/api/data.json")
      expect(source).toContain('"/zaklad/api/data.json"')
      expect(() => new Function(source)).not.toThrow()
    }
  })
})
