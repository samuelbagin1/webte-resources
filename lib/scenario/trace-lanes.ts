/**
 * Pohľad `lanes`: Call Stack, Web APIs, Microtask Queue a Task Queue. Položka má
 * stále `id`, takže vizualizér vie, ktorý callback sa presunul. `verifyLanes`
 * porovná plánovanie, spúšťanie a výpisy so skutočným behom; zásobník bez
 * callbackov, presun z Web APIs do Task Queue a fázu určuje autor.
 */

import { lanesDiff } from "@/lib/diff/lane-diff"

import type { RunEvent, TraceData, TraceRun, TraceStep, TraceView, TraceVerify } from "./trace"
import { consoleProblems } from "./trace-verify"

/** Pruhy v poradí zobrazenia. */
export const LANES = ["stack", "webapi", "micro", "task"] as const

/** Identifikátor pruhu. */
export type LaneId = (typeof LANES)[number]

/** Názvy pruhov v diagrame a paneli zmien. */
export const LANE_NAMES: Record<LaneId, string> = {
  stack: "Call Stack",
  webapi: "Web APIs",
  micro: "Microtask Queue",
  task: "Task Queue",
}

/** Karta v pruhu. `line` je riadok volania, ktoré callback naplánovalo. */
export interface LaneItem {
  id: string
  label: string
  line?: number
  /** Doplnok pod názvom, napríklad `časovač 0 ms`. */
  detail?: string
}

/** Čo práve robí event loop. */
export type LoopPhase = "idle" | "script" | "micro" | "task"

/** Stav po kroku; `stack` je od spodku po vrch, fronty od najstaršej položky. */
export type LaneState = Record<LaneId, LaneItem[]> & {
  phase: LoopPhase
  /** Funkcia, ktorú `await` pozastavil: nie je na stacku ani v žiadnom fronte. */
  paused?: string
}

/** Neuvedené pruhy sú prázdne. */
export function laneState(phase: LoopPhase, lanes: Partial<Omit<LaneState, "phase">> = {}): LaneState {
  return { phase, stack: [], webapi: [], micro: [], task: [], ...lanes }
}

/** Pohľad pre `traceScenario`. */
export const lanesView: TraceView<LaneState> = {
  kind: "lanes",
  empty: laneState("idle"),
  diff: lanesDiff,
}

/** Textová podoba diagramu pre čítače obrazovky. */
export function describeLanes(state: LaneState): string[] {
  const lanes = LANES.map((lane) => {
    const items = state[lane].map((item) => item.label).join(", ")
    return `${LANE_NAMES[lane]}: ${items || "prázdne"}.`
  })
  return state.paused ? [...lanes, `Pozastavené: ${state.paused}.`] : lanes
}

const laneOf = (state: LaneState, id: string) =>
  LANES.find((lane) => state[lane].some((item) => item.id === id))

const kindOf = (lane: LaneId) => (lane === "micro" ? "micro" : "timer")

type Claims = { events: string[]; problems: string[] }

/** Čo tvrdí jedna karta s callbackom v pruhu `lane`. */
function claim(previous: LaneState, item: LaneItem, lane: LaneId, out: Claims) {
  const from = laneOf(previous, item.id)
  if (!from) {
    if (lane === "stack") out.problems.push(`${item.label} je na stacku bez naplánovania`)
    else out.events.push(`queue ${kindOf(lane)} ${item.line}`)
    return
  }
  if (lane !== "stack" || from === "stack") return
  if (from === "webapi") out.problems.push(`${item.label} ide z Web APIs priamo na stack`)
  if (previous[from][0].id !== item.id) out.problems.push(`${item.label} predbieha vo fronte`)
  out.events.push(`start ${kindOf(from)} ${item.line}`)
}

/** Udalosti behu, ktoré tvrdí zmena medzi dvoma stavmi, a chyby modelu. */
function claims(previous: LaneState, next: LaneState): Claims {
  const out: Claims = { events: [], problems: [] }
  for (const lane of LANES) {
    for (const item of next[lane].filter((i) => i.line)) claim(previous, item, lane, out)
  }
  const lost = LANES.slice(1)
    .flatMap((lane) => previous[lane])
    .filter((item) => item.line && !laneOf(next, item.id))
  out.problems.push(...lost.map((i) => `${i.label} zmizol z frontu`))
  return out
}

const eventText = (event: RunEvent) =>
  event.type === "log"
    ? `log ${event.line} ${event.text}`
    : event.type === "end"
      ? ""
      : `${event.type} ${event.queue} ${event.line}`

function stepProblems(step: TraceStep<LaneState>, previous: LaneState, actual: string[]) {
  const { events, problems } = claims(previous, step.state)
  const written = [...events, ...step.added.map((o) => `log ${o.line} ${o.text}`)]
  const real = actual.splice(0, written.length)
  if (written.sort().join(" | ") !== real.sort().join(" | ")) {
    problems.push(`model [${written.join(" | ")}], beh [${real.join(" | ")}]`)
  }
  return problems.map((p) => `krok „${step.id}“: ${p}`)
}

function laneProblems(scenario: TraceData<LaneState>, run: TraceRun): string[] {
  const actual = (run.events ?? []).map(eventText).filter(Boolean)
  const problems = scenario.steps.flatMap((step, i) =>
    stepProblems(step, scenario.steps[i - 1]?.state ?? scenario.empty, actual)
  )
  const rest = actual.length ? [`beh pokračuje aj po poslednom kroku: ${actual.join(" | ")}`] : []
  return [...consoleProblems(scenario, run), ...problems, ...rest]
}

/** `verify` pruhov: výpisy, poradie plánovania a spúšťania callbackov a FIFO. */
export const verifyLanes: TraceVerify<LaneState> = Object.assign(laneProblems, { events: true })
