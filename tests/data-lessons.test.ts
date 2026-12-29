import { readFileSync } from "node:fs"

import { describe, expect, it } from "vitest"

import { requestSource } from "@/lib/async/request-source"
import { jsonKeys, keyLines } from "@/lib/json/link-lines"
import { fetchVerify } from "@/lib/scenario/fetch-verify"
import { modelScenario, type ModelData, type ModelScenario } from "@/lib/scenario/model"
import { emptyFetch, type FetchState } from "@/lib/scenario/model-states"
import { replaySource, storageScenario } from "@/lib/scenario/storage"
import { demoDiff, emptySnapshot, expireCookie, readCookies, readDemo, removeDemoKeys } from "@/lib/storage/demo"

import { cesty, json, uspech, xml } from "../content/04-javascript/05-fetch.steps"
import { zapisy } from "../content/04-javascript/05-fetch.styly.steps"
import { uloziska } from "../content/04-javascript/06-uloziska.steps"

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
    expect(snapshot.local).toEqual([{ key: "webte-demo:a", value: "x" }])
    expect(snapshot.session).toEqual([])
    expect(snapshot.cookies).toEqual([{ key: "webte-demo:n", value: "áno" }])
    expect(readCookies("")).toEqual([])
  })

  it("maže iba kľúče s predponou", () => {
    const local = store(foreign)
    removeDemoKeys(local)
    expect([...local.map.keys()]).toEqual(["theme", "webte:code-tab"])
    expect(expireCookie("webte-demo:n", ["/x/"])).toEqual(["webte-demo:n=; max-age=0", "webte-demo:n=; max-age=0; path=/x/"])
  })

  it("rozdiel snímok pomenuje pridané, zmenené a odstránené", () => {
    const entry = (key: string, value: string) => ({ key, value })
    const before = { ...emptySnapshot(), local: [entry("a", "1"), entry("b", "2")] }
    const after = { ...emptySnapshot(), local: [entry("a", "3")], cookies: [entry("webte-demo:c", "4")] }
    expect(demoDiff(before, after)).toEqual(['localStorage: zmenený a: "1" → "3"', "localStorage: odstránený b", 'cookies: pridaná c = "4"'])
    expect(demoDiff(after, after)).toEqual([])
  })
})

describe("scény fetch a úložísk", () => {
  const scenes = [...cesty.map((c) => c.scenario), ...zapisy.map((z) => z.scenario)]

  it.each(scenes.map((s, i) => [i, s] as const))("scéna %i má 4–9 krokov a riadky do 40 znakov", (_, scene) => {
    expect(scene.steps.length).toBeGreaterThanOrEqual(4)
    expect(scene.steps.length).toBeLessThanOrEqual(9)
    const own = scene.code.lines.filter((line) => !line.includes("/api/"))
    expect(own.filter((line) => line.length > 40)).toEqual([])
  })

  it.each(uloziska)("úložisko $id má 4–6 krokov, krátke riadky a zdroj zložený z krokov", ({ scenario }) => {
    const { steps, code, source } = scenario
    expect(steps.length).toBeGreaterThanOrEqual(4)
    expect(steps.length).toBeLessThanOrEqual(6)
    for (const { logLine } of steps) if (logLine) expect(code.lines[logLine - 1]).toContain("console.log(")
    expect(code.lines.filter((line) => line.length > 40)).toEqual([])
    expect(source).toBe(steps.map((s) => s.code).join("\n"))
    expect(replaySource(steps, 1)).toBe(`__step(0)\n${steps[0].code}\n__step(1)\n${steps[1].code}`)
    expect(() => new Function(source)).not.toThrow()
  })

  it("zdroje modelových scén sa dajú preložiť", () => {
    for (const source of zapisy.map((z) => z.scenario.source)) {
      expect(() => new Function(source)).not.toThrow()
    }
  })

  it("záložky XHR, jQuery a Axios sa overujú behom a majú rovnaké kroky", () => {
    expect(zapisy.filter((z) => z.scenario.verify).map((z) => z.id)).toEqual(["xhr", "ajax", "axios"])
    const [xhr, ...others] = zapisy.map((z) => z.scenario.steps.map((s) => s.title))
    expect(others).toEqual([xhr, xhr])
  })

  it.each([...cesty, ...zapisy.filter((z) => z.scenario.verify)])("zobrazený kód vetvy $id dá to, čo tvrdia kroky", async ({ scenario }) => {
    expect(await (scenario as ModelScenario).verify!(scenario)).toEqual([])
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
    expect(() => storageScenario({ area: "local", paths: [], steps: [] })).toThrow(/kroky/)
    const logs = { id: "a", title: "A", explain: "B", code: "console.log(1)\nconsole.log(2)" }
    expect(() => storageScenario({ area: "local", paths: [], steps: [logs] })).toThrow(/console.log/)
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
