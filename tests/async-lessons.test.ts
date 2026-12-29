import { describe, expect, it, vi } from "vitest"

import { combinatorSource } from "@/lib/async/combinator-source"
import { addClick, overlapsRun, type FreezeRun } from "@/lib/async/freeze-results"
import { FREEZE_SOURCE, WORKER_SOURCE } from "@/lib/async/freeze-source"
import { groupLog } from "@/lib/async/group-log"
import { PROMISE_SOURCE } from "@/lib/async/promise-source"
import { nodeMark, PROMISE_STEPS } from "@/lib/async/promise-steps"
import { chainDiff } from "@/lib/diff/chain-diff"
import { lanesDiff } from "@/lib/diff/lane-diff"
import { addFrame, FRAME_WINDOW, startFrames } from "@/lib/perf/frames"
import type { TraceData, TraceScenario } from "@/lib/scenario/trace"
import type { ChainState } from "@/lib/scenario/trace-chain"
import { laneState, type LaneState } from "@/lib/scenario/trace-lanes"
import { runTrace, verifyTrace } from "@/lib/trace/run-trace"

import { cakanie, callbacky, prepis } from "../content/04-javascript/04-promise-async.steps"
import { uryvky } from "../content/04-javascript/03-event-loop.steps"
import { retazenie } from "./fixtures/scenarios/retazenie"

const texts = (source: string) => runTrace({ source } as TraceData, false).console.map((o) => o.text)

const rewrite = <S>(scenario: TraceScenario<S>, id: string, state: S) =>
  verifyTrace({ ...scenario, steps: scenario.steps.map((s) => (s.id === id ? { ...s, state } : s)) }).join("\n")

describe("úryvky event loopu", () => {
  it.each(uryvky)("$id: výpisy v poslednom kroku dá skutočný beh", ({ scenario }) => {
    const real = texts(scenario.source)
    expect(scenario.steps.at(-1)!.log.map((o) => o.text)).toEqual(real)
    expect(scenario.code.lines.filter((l) => l.length > 40)).toEqual([])
  })

  const [first, third] = uryvky.map((u) => u.scenario as TraceScenario<LaneState>)
  const state = (id: string, scenario = third) => scenario.steps.find((s) => s.id === id)!.state

  it("verify odhalí callback v nesprávnom fronte", () => {
    const wrong = state("then")
    const moved = { ...wrong, micro: [], task: [...wrong.task, ...wrong.micro] }
    expect(rewrite(third, "then", moved)).toContain("model [queue timer 3], beh [queue micro 3]")
  })

  it("verify odhalí predbiehanie vo fronte", () => {
    const tri = state("tri")
    const swapped = { ...tri, stack: [state("qm").micro[1]], micro: [state("qm").micro[0]] }
    expect(rewrite(third, "tri", swapped)).toContain("predbieha vo fronte")
  })

  it("verify odhalí callback, ktorý zmizol alebo je navyše", () => {
    expect(rewrite(first, "d", laneState("script"))).toContain("zmizol z frontu")
    expect(verifyTrace({ ...first, steps: first.steps.slice(0, -1) }).join()).toContain("beh dal")
  })

  it("panel: presun, nový callback a prázdny stack", () => {
    const [a, b] = [state("then", first), state("vyprsal", first)]
    expect(lanesDiff(a, b)).toEqual(["callback B: Web APIs → Task Queue"])
    expect(lanesDiff(b, state("koniec", first))).toEqual(["Call Stack: prázdny"])
    expect(lanesDiff(a, a)).toEqual([])
  })
})

describe("await", () => {
  const steps = (cakanie as TraceScenario<LaneState>).steps

  it("pozastavená funkcia nie je v žiadnom pruhu a vráti sa cez microtask", () => {
    const paused = steps.filter((s) => s.state.paused)
    expect(paused.map((s) => s.id)).toEqual(["await", "za", "volno", "vyprsal"])
    for (const { state } of paused) {
      expect([...state.stack, ...state.micro].some((i) => i.label.includes("pozdrav"))).toBe(false)
    }
    expect(lanesDiff(steps[0].state, steps[1].state)).toContain("pozdrav(): pozastavená")
    expect(lanesDiff(steps[1].state, steps[2].state)).toEqual([])
    expect(steps[5].rows).toEqual([
      "Promise: pending → fulfilled",
      "callback časovača: Task Queue → Call Stack",
      "zvyšok pozdrav(): pridaný do Microtask Queue",
    ])
    expect(steps[6].rows[0]).toBe('meno: "Anna"')
    expect(lanesDiff(steps[5].state, steps[6].state)).toContain("zvyšok pozdrav(): Microtask Queue → Call Stack")
  })
})

describe("vnorené callbacky", () => {
  it("hodnoty parametrov a argumentov zodpovedajú behu", () => {
    const { levels } = callbacky.steps.at(-1)!.state
    let source = callbacky.source.replace("function nacitaj(h, hotovo) {", "$&\n args.push(h);")
    for (const { params } of levels) source = source.replace(`(${params.join(", ")}) => {`, `$&\n seen.push([${params}]);`)
    const args: unknown[] = []
    const seen: unknown[][] = []
    const queue: (() => void)[] = []
    new Function("args", "seen", "setTimeout", "console", source)(args, seen, (task: () => void) => queue.push(task), { log() {} })
    while (queue.length) queue.shift()!()
    expect(levels.map((l) => l.arg)).toEqual(args.map((a) => JSON.stringify(a)))
    expect(levels.map((l) => l.values)).toEqual(seen.map((row) => row.map((v) => JSON.stringify(v))))
  })

  it("panel povie, čo callback dostal a čo sa zavolá", () => {
    expect(callbacky.steps[1].rows).toEqual([
      'callback 1 dostal: e1 = null, meno = "Anna"',
      'zavolá sa nacitaj("Anna #7")',
      "setTimeout neskôr zavolá callback 2",
    ])
  })
})

describe("reťaz", () => {
  const chain = retazenie as TraceScenario<ChainState>
  const links = chain.steps.at(-1)!.state.links

  it("verify odhalí inú hodnotu a vykonaný preskočený článok", () => {
    const patch = (id: string, change: object) => ({ links: links.map((l) => (l.id === id ? { ...l, ...change } : l)) })
    expect(rewrite(chain, "finally", patch("krat", { output: "21" }))).toContain("beh [false, 2, 20]")
    expect(rewrite(chain, "finally", patch("c", { status: "done" }))).toContain("v behu sa nevykonal")
    expect(rewrite(chain, "finally", patch("d", { status: "skipped" }))).toContain("v behu sa vykonal")
  })

  it("model zodpovedá behu", () => {
    expect(verifyTrace(chain)).toEqual([])
  })

  it("panel spojí čakajúce články a uvedie hodnoty", () => {
    expect(chain.steps[0].rows).toEqual([
      "+ články reťaze: 6, všetky čakajú",
      "Promise.resolve(2): vrátil 2",
    ])
    expect(chainDiff(chain.steps[2].state, chain.steps[3].state)).toEqual([".then(c): preskočený"])
  })

  it("oba zápisy vypíšu to isté", () => {
    expect(texts(prepis.right.code)).toEqual(texts(prepis.left.code))
    expect(texts(prepis.left.code)).toEqual(["chyba 20", "fin"])
  })
})

/** Spustí zobrazený zdroj s virtuálnymi časovačmi kontextu. */
describe("zobrazené zdroje ukážok", () => {
  it("druhé vyrovnanie Promise nezmení nič", () => {
    const source = `const p = new Promise((resolve, reject) => {
  resolve("Anna");
  reject(new Error("chyba"));
  resolve("Peter");
});
p.then((v) => console.log(v)).catch((e) => console.log(e.message));`
    expect(texts(source)).toEqual(["Anna"])
  })

  it("all a race: úspech, zamietnutie a poradie", () => {
    expect(texts(combinatorSource("all"))).toEqual(["then A,B,C"])
    expect(texts(combinatorSource("all", "B"))).toEqual(["catch B"])
    expect(texts(combinatorSource("race"))).toEqual(["then B"])
    expect(texts(combinatorSource("race", "B"))).toEqual(["catch B"])
  })

  it.each(["ok", "fail"] as const)("Promise (%s): výpisy krokov a ich riadky zodpovedajú behu", (outcome) => {
    const real = runTrace({ source: PROMISE_SOURCE[outcome] } as TraceData, false).console
    const printed = PROMISE_STEPS[outcome].filter((s) => s.output)
    expect(printed.map((s) => ({ line: s.lines[0], text: s.output }))).toEqual(real)
  })

  it("Promise: cesta dostane farbu až po poslednom kroku", () => {
    const marks = (count: number) => (["fulfilled", ".then", ".finally", "rejected"] as const).map((n) => nodeMark("ok", count, n))
    expect(marks(2)).toEqual(["waiting", "waiting", "waiting", "waiting"])
    expect(marks(3)).toEqual(["active", "waiting", "waiting", "skipped"])
    expect(marks(4)).toEqual(["passed", "active", "waiting", "skipped"])
    expect(marks(5)).toEqual(["done", "done", "done", "skipped"])
  })

  it("kúsky aj zablokovanie dokončia výpočet", () => {
    const now = vi.spyOn(performance, "now")
    let time = 0
    now.mockImplementation(() => (time += 5))
    const log: string[] = []
    const queue: (() => void)[] = []
    let click = () => {}
    const button = { addEventListener: (_: string, listener: () => void) => void (click = listener) }
    const run = (source: string) =>
      new Function("console", "setTimeout", "document", source)(
        { log: (t: string) => log.push(t) },
        (task: (n: number) => void, _: number, rest: number) => queue.push(() => task(rest)),
        { querySelector: () => button }
      )
    run(FREEZE_SOURCE.block)
    run(FREEZE_SOURCE.chunks)
    expect(queue).toHaveLength(1)
    while (queue.length) queue.shift()!()
    click()
    expect(log).toEqual(["hotovo", "hotovo", "klik"])
    now.mockRestore()
  })

  it("riadky zdrojov majú najviac 40 znakov", () => {
    const sources = [...Object.values(FREEZE_SOURCE), WORKER_SOURCE, ...Object.values(PROMISE_SOURCE), combinatorSource("all", "B"), prepis.left.code, prepis.right.code]
    expect(sources.flatMap((s) => s.split("\n")).filter((l) => l.length > 40)).toEqual([])
  })
})

describe("výsledky zamrznutia", () => {
  const run: FreezeRun = { mode: "block", start: 100, end: 2100 }

  it("ráta iba kliky z času výpočtu, aj keď sa vybavia po ňom", () => {
    let results = addClick({}, run, 50, 60)
    expect(results).toEqual({})
    results = addClick(results, run, 600, 2110)
    results = addClick(results, run, 2000, 2112)
    results = addClick(results, run, 2200, 2201)
    expect(results).toEqual({ block: { clicks: 2, wait: 1510 } })
  })

  it("konzola spojí iba rovnaké výpisy za sebou", () => {
    expect(groupLog(["klik", "klik", "hotovo", "klik"])).toEqual([
      { text: "klik", count: 2 },
      { text: "hotovo", count: 1 },
      { text: "klik", count: 1 },
    ])
  })

  it("rozostup snímok patrí behu, iba ak doň zasahuje", () => {
    expect(overlapsRun(run, 2110, 2020)).toBe(true)
    expect(overlapsRun(run, 95, 16)).toBe(false)
    expect(overlapsRun(run, 2600, 400)).toBe(false)
  })
})

describe("meranie snímok", () => {
  const frames = (times: number[]) => times.reduce(addFrame, startFrames(0))

  it("zablokované okná majú 0 FPS a rozostup sa zapamätá", () => {
    const steady = frames(Array.from({ length: 16 }, (_, i) => (i + 1) * 16))
    expect(steady.samples).toEqual([60])
    const blocked = addFrame(steady, steady.last + 4 * FRAME_WINDOW)
    expect(blocked.longest).toBe(1000)
    expect(blocked.samples.filter((s) => s === 0).length).toBeGreaterThanOrEqual(3)
  })

  it("prvá snímka s časom pred začiatkom merania nič neuzavrie", () => {
    const early = addFrame(startFrames(100), 99.5)
    expect(early.samples).toEqual([])
    expect(early.longest).toBe(0)
  })
})
