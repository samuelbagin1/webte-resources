// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest"

import { leakRows } from "@/lib/memory/leak-rows"
import { createLeakRun, NO_COUNTS } from "@/lib/memory/leak-run"
import { leakCode, LEAK_SOURCES, MAX_RUNS, type LeakId, type LeakVariant } from "@/lib/memory/leak-sources"
import { reachableIds } from "@/lib/memory/reachability"
import { ref } from "@/lib/scenario/trace-memory"
import type { ReachState } from "@/lib/scenario/trace-reach"
import { verifyTrace } from "@/lib/trace/run-trace"

import { dosiahnutelnost } from "../content/03-dom/08-memory-leaks.steps"

const LEAKS = Object.keys(LEAK_SOURCES) as LeakId[]

describe("scéna dosiahnuteľnosti", () => {
  const steps = dosiahnutelnost.steps
  const broken = (id: string, patch: Partial<ReachState>) =>
    verifyTrace({
      ...dosiahnutelnost,
      steps: steps.map((s) => (s.id === id ? { ...s, state: { ...s.state, ...patch } } : s)),
    }).join("\n")

  it("zodpovedá behu a má krátke riadky", () => {
    expect(verifyTrace(dosiahnutelnost)).toEqual([])
    expect(dosiahnutelnost.code.lines.filter((l) => l.length > 36)).toEqual([])
  })

  it("dosiahnuteľné objekty po každom kroku", () => {
    expect(steps.map((s) => [...reachableIds(s.state)].sort().join(""))).toEqual([
      "0123", "012345", "012345", "01245", "012", "012", "012",
    ])
  })

  it("riadky panelu", () => {
    expect(steps.map((s) => ({ krok: s.id, riadky: s.rows }))).toMatchInlineSnapshot(`
      [
        {
          "krok": "objekty",
          "riadky": [
            "+ window.app → #1",
            "+ objekty: #1 app, #2 kosik, #3 user",
          ],
        },
        {
          "krok": "premenne",
          "riadky": [
            "+ a → #4",
            "+ b → #5",
            "+ objekty: #4 A, #5 B",
          ],
        },
        {
          "krok": "cyklus",
          "riadky": [
            "+ A.druhy → #5",
            "+ B.druhy → #4",
          ],
        },
        {
          "krok": "user",
          "riadky": [
            "app.user: #3 → null",
            "nedosiahnuteľné: #3 user",
          ],
        },
        {
          "krok": "korene",
          "riadky": [
            "a: #4 → null",
            "b: #5 → null",
            "nedosiahnuteľné: #4 A, #5 B",
          ],
        },
        {
          "krok": "mark",
          "riadky": [
            "mark: označené #1 app, #2 kosik",
            "neoznačené: #3 user, #4 A, #5 B",
          ],
        },
        {
          "krok": "sweep",
          "riadky": [
            "− uvoľnené: #3 user, #4 A, #5 B",
            "objekty v pamäti: 5 → 2",
          ],
        },
      ]
    `)
  })

  it("odhalí chybný odkaz, chýbajúcu premennú a predčasné uvoľnenie", () => {
    const { state } = steps[3]
    expect(broken("user", { objects: { ...state.objects, 1: { kosik: ref(2), user: ref(3) } } })).toContain("#1.user")
    expect(broken("cyklus", { vars: { window: ref(0), a: ref(4) } })).toContain("b: v behu je")
    const swept = { ...state.objects }
    delete swept[3]
    expect(broken("user", { objects: swept })).toContain("z pamäte zmizli [3], model čaká []")
    expect(broken("sweep", { objects: steps[4].state.objects })).toContain("model čaká [3,4,5]")
  })
})

/** Nové izolované okno, ako v ukážke. */
function open(leak: LeakId, variant: LeakVariant) {
  const frame = document.createElement("iframe")
  document.body.append(frame)
  const target = frame.contentWindow as Window & typeof globalThis
  return { target, run: createLeakRun(target, leak, LEAK_SOURCES[leak][variant]) }
}

afterEach(() => document.body.replaceChildren())

describe("ukážky únikov", () => {
  it.each([
    ["listener", "unik", 10, 20],
    ["listener", "oprava", 0, 0],
    ["interval", "unik", 10, 20],
    ["interval", "oprava", 0, 0],
    ["detached", "unik", 10, 20],
    ["detached", "oprava", 0, 0],
    ["global", "unik", 1, 1],
    ["global", "oprava", 0, 0],
  ] as const)("%s, %s: zadržané po 10 a 20 volaniach", (leak, variant, first, second) => {
    const { run } = open(leak, variant)
    expect(run.step()).toMatchObject({ runs: 10, retained: first })
    expect(run.step()).toMatchObject({ runs: 20, retained: second })
    run.dispose()
    expect("data" in window).toBe(false)
  })

  it("počet volaní má hornú hranicu a dispose zruší registrácie", () => {
    const { run, target } = open("listener", "unik")
    let counts = NO_COUNTS
    for (let i = 0; i < 15; i++) counts = run.step()
    expect(counts).toMatchObject({ runs: MAX_RUNS, retained: MAX_RUNS, handlers: MAX_RUNS })
    run.dispose()
    target.dispatchEvent(new target.Event("resize"))
    expect(run.step().retained).toBe(0)
  })

  it("zobrazený kód sa dá skopírovať a spustiť", () => {
    for (const leak of LEAKS) {
      for (const variant of ["unik", "oprava"] as const) {
        const { target } = open(leak, variant)
        const code = leakCode(LEAK_SOURCES[leak][variant])
        expect(() => new target.Function(code)()).not.toThrow()
        expect(code.split("\n").filter((l) => l.length > 36), `${leak} ${variant}`).toEqual([])
        target.close()
      }
    }
  })

  it("v prísnom režime zápis bez deklarácie vyhodí ReferenceError", () => {
    // Bežná funkcia: `vm` okno jsdom túto chybu nevyhodí, prehliadač ju overuje E2E.
    const code = `"use strict";\n${leakCode(LEAK_SOURCES.global.unik)}`
    expect(() => new Function(code)()).toThrow(ReferenceError)
  })

  it("panel uvádza iba zmenené hodnoty", () => {
    const rows = LEAKS.flatMap((leak) =>
      (["unik", "oprava"] as const).map((variant) => {
        const { run } = open(leak, variant)
        const first = run.step()
        const second = run.step()
        run.dispose()
        return {
          ukazka: `${leak} ${variant}`,
          prvy: leakRows(leak, variant, NO_COUNTS, first),
          druhy: leakRows(leak, variant, first, second),
        }
      })
    )
    expect(leakRows("global", "unik", NO_COUNTS, NO_COUNTS)).toEqual([])
    expect(rows).toMatchInlineSnapshot(`
      [
        {
          "druhy": [
            "zadržané polia pole: 10 → 20",
            "jedna udalosť resize spustí obslúh: 10 → 20",
            "volania addEventListener: 10 → 20",
          ],
          "prvy": [
            "zadržané polia pole: 0 → 10",
            "jedna udalosť resize spustí obslúh: 0 → 10",
            "volania addEventListener: 0 → 10",
          ],
          "ukazka": "listener unik",
        },
        {
          "druhy": [
            "volania addEventListener: 10 → 20",
            "registrácie zrušené cez signal: 10 → 20",
          ],
          "prvy": [
            "volania addEventListener: 0 → 10",
            "registrácie zrušené cez signal: 0 → 10",
          ],
          "ukazka": "listener oprava",
        },
        {
          "druhy": [
            "zadržané polia pole: 10 → 20",
            "volania setInterval: 10 → 20",
          ],
          "prvy": [
            "zadržané polia pole: 0 → 10",
            "volania setInterval: 0 → 10",
          ],
          "ukazka": "interval unik",
        },
        {
          "druhy": [
            "volania setInterval: 10 → 20",
            "volania clearInterval: 10 → 20",
          ],
          "prvy": [
            "volania setInterval: 0 → 10",
            "volania clearInterval: 0 → 10",
          ],
          "ukazka": "interval oprava",
        },
        {
          "druhy": [
            "odpojené prvky li v poli: 10 → 20",
            "prvky li vytvorené a odobraté: 10 → 20",
          ],
          "prvy": [
            "odpojené prvky li v poli: 0 → 10",
            "prvky li vytvorené a odobraté: 0 → 10",
          ],
          "ukazka": "detached unik",
        },
        {
          "druhy": [
            "prvky li vytvorené a odobraté: 10 → 20",
          ],
          "prvy": [
            "prvky li vytvorené a odobraté: 0 → 10",
          ],
          "ukazka": "detached oprava",
        },
        {
          "druhy": [
            "window.data: nové pole, predošlé už nič nedrží",
            "volania nacitaj(): 10 → 20",
          ],
          "prvy": [
            "window.data: neexistuje → pole s 1000 prvkami",
            "volania nacitaj(): 0 → 10",
          ],
          "ukazka": "global unik",
        },
        {
          "druhy": [
            "volania nacitaj(): 10 → 20",
          ],
          "prvy": [
            "volania nacitaj(): 0 → 10",
          ],
          "ukazka": "global oprava",
        },
      ]
    `)
  })
})
