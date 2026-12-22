/**
 * Pohľad `reach`: graf odkazov od koreňov a fázy mark a sweep (model GC).
 * `verifyReach` porovná po každom kroku dosiahnuteľnú časť so skutočným behom.
 * Uvoľnenie pamäte sa z kódu pozorovať nedá, preto ho kontroluje iba model.
 */

import { reachDiff } from "@/lib/diff/reach-diff"
import { reachableIds } from "@/lib/memory/reachability"

import { ref, verifyMemory, type MemoryState } from "./trace-memory"
import type { TraceData, TraceRun, TraceView, TraceVerify } from "./trace"

/** Meno a poloha karty objektu v mriežke diagramu (od 1). */
export interface ReachPlace {
  name: string
  col: number
  row: number
}

/** Stav pamäte po kroku s fázou zberu. */
export interface ReachState extends MemoryState {
  places: Record<string, ReachPlace>
  /** `mark`: dosiahnuteľné sú označené; `sweep`: neoznačené už neexistujú. */
  phase?: "mark" | "sweep"
}

/** Objekt `#0` je `window`; ostatné čísla sú objekty lekcie. */
export const WINDOW_ID = 0

/** Pohľad pre `traceScenario`; pred prvým krokom existuje iba prázdny `window`. */
export const reachView: TraceView<ReachState> = {
  kind: "reach",
  empty: {
    vars: { window: ref(WINDOW_ID) },
    objects: { [WINDOW_ID]: {} },
    places: { [WINDOW_ID]: { name: "window", col: 1, row: 1 } },
  },
  diff: reachDiff,
}

/** Stav bez nedosiahnuteľných objektov, teda to, čo vidí bežiaci kód. */
function visiblePart({ vars, objects }: ReachState): MemoryState {
  const alive = reachableIds({ vars, objects })
  return {
    vars,
    objects: Object.fromEntries(Object.entries(objects).filter(([id]) => alive.has(id))),
  }
}

/** Pravidlo modelu: objekt zmizne iba vo fáze sweep a zmiznú práve nedosiahnuteľné. */
function sweepProblems(steps: TraceData<ReachState>["steps"]): string[] {
  let previous: ReachState = reachView.empty
  return steps.flatMap((step) => {
    const before = previous
    const state = step.state
    previous = state
    const gone = Object.keys(before.objects).filter((id) => !(id in state.objects))
    const alive = reachableIds(before)
    const expected = state.phase === "sweep" ? Object.keys(before.objects).filter((id) => !alive.has(id)) : []
    return gone.join() === expected.join()
      ? []
      : [`krok „${step.id}“: z pamäte zmizli [${gone.join()}], model čaká [${expected.join()}]`]
  })
}

function reachProblems(scenario: TraceData<ReachState>, run: TraceRun): string[] {
  const steps = scenario.steps.map((s) => ({ ...s, state: visiblePart(s.state) }))
  return [...verifyMemory({ ...scenario, empty: reachView.empty, steps }, run), ...sweepProblems(scenario.steps)]
}

/** `verify` grafu: hodnoty, identita a tým aj dosiahnuteľnosť po každom riadku. */
export const verifyReach: TraceVerify<ReachState> = Object.assign(reachProblems, {
  snapshots: true,
  roots: ["window"],
})
