import { readdirSync, statSync } from "node:fs"
import { join } from "node:path"

import { describe, expect, it } from "vitest"

import type { TraceScenario } from "@/lib/scenario/trace"
import { ref, type MemoryState } from "@/lib/scenario/trace-memory"
import { verifyTrace } from "@/lib/trace/run-trace"

/** Všetky trace scenáre obsahu, aj zo zoznamov úryvkov. */
async function contentTraces(): Promise<[string, TraceScenario][]> {
  const found = new Map<TraceScenario, string>()
  for (const chapter of readdirSync("content")) {
    const dir = join("content", chapter)
    if (!statSync(dir).isDirectory()) continue
    for (const file of readdirSync(dir).filter((f) => f.endsWith(".steps.ts"))) {
      const exports: Record<string, unknown> = await import(`../content/${chapter}/${file}`)
      for (const [key, value] of Object.entries(exports)) {
        const list = Array.isArray(value) ? value.map((item) => item?.scenario) : [value]
        for (const scenario of list) {
          if (scenario?.kind === "trace") found.set(scenario, `${file} ${key}`)
        }
      }
    }
  }
  return [...found].map(([scenario, name], i) => [`${name} #${i + 1}`, scenario])
}

const traces = await contentTraces()

describe("trace scenáre obsahu", () => {
  it("lekcie 4.1, 4.3, 4.4 a 3.8 majú všetky scény", () => {
    expect(traces).toHaveLength(12)
  })

  it.each(traces)("%s zodpovedá skutočnému behu", (_, scenario) => {
    expect(verifyTrace(scenario)).toEqual([])
  })

  it.each(traces)("%s má 4–9 krokov a riadky do 45 znakov", (_, scenario) => {
    expect(scenario.steps.length).toBeGreaterThanOrEqual(4)
    expect(scenario.steps.length).toBeLessThanOrEqual(9)
    expect(scenario.code.lines.filter((line) => line.length > 45)).toEqual([])
  })
})

/** Kópia scenára, v ktorej sa zmení stav kroku. */
function broken(scenario: TraceScenario<MemoryState>, step: string, state: MemoryState) {
  const steps = scenario.steps.map((s) => (s.id === step ? { ...s, state } : s))
  return verifyTrace({ ...scenario, steps }).join("\n")
}

describe("verify odhalí chybný model", async () => {
  const { zalozky } = await import("../content/04-javascript/01-kopie.steps")
  const shallow = zalozky.find((s) => s.id === "plytka")!.scenario
  const spread = shallow.steps[1].state

  it("kópia zapísaná ako ten istý objekt", () => {
    const state = { vars: { student: ref(1), kopia: ref(1) }, objects: { 1: spread.objects[1], 2: spread.objects[2] } }
    expect(broken(shallow, "spread", state)).toContain("kopia: #1 nie je ten istý objekt")
  })

  it("zdieľaný vnorený objekt zapísaný ako skopírovaný", () => {
    const state = {
      vars: spread.vars,
      objects: { ...spread.objects, 3: { meno: "Anna", adresa: ref(4) }, 4: { mesto: "Nitra" } },
    }
    expect(broken(shallow, "spread", state)).toContain("#3.adresa")
  })

  it("zmena uvedená o krok skôr", () => {
    expect(broken(shallow, "meno", shallow.steps[3].state)).toContain("#2.mesto")
  })

  it("chýbajúca premenná a nedostupný objekt", () => {
    const state = { vars: { student: ref(1) }, objects: spread.objects }
    const problems = broken(shallow, "spread", state)
    expect(problems).toContain("kopia: v behu je, v trace chýba")
    expect(problems).toContain("objekt #3 nie je dostupný")
  })

  it("iný text alebo riadok výpisu a chýbajúce verify", () => {
    const steps = shallow.steps.map((s) => ({ ...s, added: s.added.map((o) => ({ ...o, text: "Peter" })) }))
    expect(verifyTrace({ ...shallow, steps }).join()).toContain("konzola:")
    expect(verifyTrace({ ...shallow, verify: undefined })).toEqual(["trace nemá verify"])
  })

  it("nezachytená chyba a nevykonaný kód", () => {
    const source = "missing()"
    const code = { ...shallow.code, lines: [source] }
    expect(verifyTrace({ ...shallow, source, code, steps: [] }).join()).toContain("kód sa nevykonal")
  })
})
