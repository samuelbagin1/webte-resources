import { describe, expect, it } from "vitest"

import {
  createProgressStore,
  emptyProgress,
  finish,
  lessonState,
  parseProgress,
  PROGRESS_KEY,
  resume,
  stepHash,
  visit,
  type ProgressStorage,
} from "@/lib/progress"
import { DEMO_PREFIX } from "@/lib/storage/demo"

function memory(initial: Record<string, string> = {}): ProgressStorage & { data: Map<string, string> } {
  const data = new Map(Object.entries(initial))
  return {
    data,
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => void data.set(key, value),
    removeItem: (key) => void data.delete(key),
  }
}

describe("postup", () => {
  it("kľúč nepatrí do predpony ukážok úložísk", () => {
    expect(PROGRESS_KEY.startsWith(DEMO_PREFIX)).toBe(false)
  })

  it("otvorenie si pamätá krok iba tej istej lekcie", () => {
    let p = visit(emptyProgress(), "css/tabulka", "#krok-a-3")
    p = visit(p, "css/tabulka")
    expect(p.last).toEqual({ lesson: "css/tabulka", step: "#krok-a-3" })
    p = visit(p, "css/grid")
    expect(p.last).toEqual({ lesson: "css/grid" })
    expect(p.visited).toEqual(["css/tabulka", "css/grid"])
  })

  it("dokončená lekcia je aj navštívená a záznam sa nezdvojí", () => {
    const p = finish(finish(emptyProgress(), "a/b"), "a/b")
    expect(p.finished).toEqual(["a/b"])
    expect(lessonState(p, "a/b")).toBe("finished")
    expect(lessonState(visit(emptyProgress(), "c/d"), "c/d")).toBe("visited")
    expect(lessonState(p, "c/d")).toBe("new")
  })

  it.each([null, "", "x", "[]", "null", '{"version":2,"visited":["a/b"]}'])("poškodený obsah %s je prázdny postup", (raw) => {
    expect(parseProgress(raw)).toEqual(emptyProgress())
  })

  it("zahodí polia so zlým tvarom", () => {
    const raw = JSON.stringify({ version: 1, visited: ["a/b", 5, "a/b"], finished: "a/b", last: { lesson: "a/b", step: "#x" } })
    expect(parseProgress(raw)).toEqual({ version: 1, visited: ["a/b"], finished: [], last: { lesson: "a/b" } })
    expect(parseProgress(JSON.stringify({ version: 1, last: { lesson: 3 } })).last).toBeUndefined()
    expect(stepHash("#krok-a-polia-12")).toBe("#krok-a-polia-12")
    expect(stepHash("#kviz-x")).toBeUndefined()
  })

  it("nenadviaže na lekciu, ktorá už neexistuje", () => {
    const p = visit(emptyProgress(), "css/zrusena", "#krok-a-2")
    expect(resume(p, ["css/tabulka"])).toBeUndefined()
    expect(resume(p, ["css/zrusena"])).toEqual(p.last)
  })

  it("adaptér číta, zapisuje, ohlási zmenu a maže iba svoj kľúč", () => {
    const storage = memory({ cudzi: "1" })
    const store = createProgressStore(() => storage)
    let changes = 0
    const stop = store.subscribe(() => changes++)
    store.update((p) => visit(p, "a/b"))
    store.update((p) => visit(p, "a/b"))
    expect(changes).toBe(1)
    expect(parseProgress(store.read()).visited).toEqual(["a/b"])
    store.clear()
    expect([...storage.data.keys()]).toEqual(["cudzi"])
    stop()
    store.update((p) => visit(p, "a/b"))
    expect(changes).toBe(2)
  })

  it("zakázané úložisko nevyhodí chybu", () => {
    const store = createProgressStore(() => {
      throw new Error("SecurityError")
    })
    expect(store.read()).toBeNull()
    expect(() => store.update((p) => visit(p, "a/b"))).not.toThrow()
    expect(() => store.clear()).not.toThrow()
  })
})
