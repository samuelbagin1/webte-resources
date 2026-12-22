import { describe, expect, it } from "vitest"

import { consoleRows, memoryDiff, scopeDiff } from "@/lib/diff/trace-diff"
import { traceScenario, type TraceStepInput } from "@/lib/scenario/trace"
import { memoryView, type MemoryState } from "@/lib/scenario/trace-memory"
import { memoryAfter, memoryBefore, scopeFixture, traceFixture } from "@/tests/fixtures/visualizers/trace"

const step: TraceStepInput<MemoryState> = {
  id: "a", title: "A", explain: "Vysvetlenie.", lines: [1], state: { vars: { x: 1 }, objects: {} },
}
const build = (steps: TraceStepInput<MemoryState>[]) =>
  traceScenario({ view: memoryView, code: "const x = 1;\n}", steps })

describe("traceScenario", () => {
  it("priradí riadky krokom a zhromaždí výpisy", () => {
    expect(traceFixture.code.introducedAt).toEqual([0, 1, 2, 3])
    expect(traceFixture.code.focusAt).toEqual([[0], [1], [2], [3]])
    expect(traceFixture.declarations).toEqual({ a: "const", b: "const" })
    expect(traceFixture.steps[3].log).toEqual([{ line: 4, text: "2" }])
    expect(build([step]).code.introducedAt).toEqual([0, 0])
  })

  it.each([
    ["duplicitné id", [step, step]],
    ["riadok mimo kódu", [{ ...step, lines: [3] }]],
    ["chýbajúce vysvetlenie", [{ ...step, explain: " " }]],
    ["krok bez zmeny", [step, { ...step, id: "b" }]],
  ])("odmietne: %s", (_, steps) => {
    expect(() => build(steps)).toThrow("[scenár]")
  })
})

describe("riadky panelu zmien", () => {
  it("kópia: nový objekt a zdieľaný vnorený objekt", () => {
    expect(memoryDiff(memoryBefore, memoryAfter)).toEqual([
      "kopia → #3 (nový objekt)",
      "#3.adresa → #2 (zdieľaný, bez kópie)",
    ])
    expect(memoryDiff(memoryAfter, memoryAfter)).toEqual([])
  })

  it("rovnaké výpisy spojí", () => {
    const out = { line: 2, text: "3" }
    expect(consoleRows([out, out, out])).toEqual(['konzola: + "3" 3× [Riadok 2]'])
  })

  it("scope: hľadanie, držaný scope a zánik", () => {
    const rows = scopeDiff({ scopes: [] }, scopeFixture)
    expect(rows[0]).toBe("meno: pozdrav() → vytvorPozdrav() (nájdené)")
    expect(rows).toContain('+ scope #1 vytvorPozdrav(): meno = "Anna", drží ho pozdrav')
    expect(scopeDiff(scopeFixture, { scopes: scopeFixture.scopes.slice(0, 2) })).toEqual(["− scope #2 pozdrav()"])
  })
})
