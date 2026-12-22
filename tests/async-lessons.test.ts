import { describe, expect, it, vi } from "vitest"

import { combinatorSource } from "@/lib/async/combinator-source"
import { FREEZE_SOURCE, WORKER_SOURCE } from "@/lib/async/freeze-source"
import { PROMISE_SOURCE } from "@/lib/async/promise-source"
import { chainDiff } from "@/lib/diff/chain-diff"
import { lanesDiff } from "@/lib/diff/lane-diff"
import { addFrame, FRAME_WINDOW, startFrames } from "@/lib/perf/frames"
import type { TraceData, TraceScenario } from "@/lib/scenario/trace"
import type { ChainState } from "@/lib/scenario/trace-chain"
import { laneState, type LaneState } from "@/lib/scenario/trace-lanes"
import { runTrace, verifyTrace } from "@/lib/trace/run-trace"

import { retazenie, prepis } from "../content/04-javascript/04-promise-async.steps"
import { uryvky } from "../content/04-javascript/03-event-loop.steps"

const texts = (source: string) => runTrace({ source } as TraceData, false).console.map((o) => o.text)

const rewrite = <S>(scenario: TraceScenario<S>, id: string, state: S) =>
  verifyTrace({ ...scenario, steps: scenario.steps.map((s) => (s.id === id ? { ...s, state } : s)) }).join("\n")

describe("úryvky event loopu", () => {
  it.each(uryvky)("$id: poradie v predpovedi aj poslednom kroku dá skutočný beh", ({ scenario, order }) => {
    const real = texts(scenario.source)
    const label = (id: string) => order.items.find((i) => i.id === id)!.label.replaceAll("`", "")
    expect(order.answer.map(label)).toEqual(real)
    expect(scenario.steps.at(-1)!.log.map((o) => o.text)).toEqual(real)
    expect(scenario.code.lines.filter((l) => l.length > 40)).toEqual([])
  })

  const [first, , third] = uryvky.map((u) => u.scenario as TraceScenario<LaneState>)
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
    expect(rewrite(first, "c", laneState("script"))).toContain("zmizol z frontu")
    expect(verifyTrace({ ...first, steps: first.steps.slice(0, -1) }).join()).toContain("beh dal")
  })

  it("panel: presun, nový callback a prázdny stack", () => {
    const [a, b] = [state("casovac", first), state("vyprsal", first)]
    expect(lanesDiff(a, b)).toEqual(["callback B: Web APIs → Task Queue"])
    expect(lanesDiff(b, state("koniec", first))).toEqual(["Call Stack: prázdny"])
    expect(lanesDiff(a, a)).toEqual([])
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
  it("karta Promise: druhé vyrovnanie nezmení nič", () => {
    const script = `${PROMISE_SOURCE}
resolve("Anna");
reject(new Error("neskoro"));`
    expect(texts(script)).toEqual(["then Anna", "finally"])
    expect(texts(`${PROMISE_SOURCE}\nreject(new Error("chyba"));`)).toEqual(["catch chyba", "finally"])
  })

  it("all a race: úspech, zamietnutie a poradie", () => {
    expect(texts(combinatorSource("all"))).toEqual(["then A,B,C"])
    expect(texts(combinatorSource("all", "B"))).toEqual(["catch B"])
    expect(texts(combinatorSource("race"))).toEqual(["then B"])
    expect(texts(combinatorSource("race", "B"))).toEqual(["catch B"])
  })

  it("kúsky aj zablokovanie dokončia výpočet", () => {
    const now = vi.spyOn(performance, "now")
    let time = 0
    now.mockImplementation(() => (time += 5))
    const log: string[] = []
    const queue: (() => void)[] = []
    const run = (source: string) =>
      new Function("console", "setTimeout", source)(
        { log: (t: string) => log.push(t) },
        (task: (n: number) => void, _: number, rest: number) => queue.push(() => task(rest))
      )
    run(FREEZE_SOURCE.block)
    run(FREEZE_SOURCE.chunks)
    expect(queue).toHaveLength(1)
    while (queue.length) queue.shift()!()
    expect(log).toEqual(["hotovo", "hotovo"])
    now.mockRestore()
  })

  it("riadky zdrojov majú najviac 40 znakov", () => {
    const sources = [...Object.values(FREEZE_SOURCE), WORKER_SOURCE, PROMISE_SOURCE, combinatorSource("all", "B"), prepis.left.code, prepis.right.code]
    expect(sources.flatMap((s) => s.split("\n")).filter((l) => l.length > 40)).toEqual([])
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
