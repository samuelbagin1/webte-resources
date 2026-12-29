/** Riadky panelu zmien pruhov: presuny, nové callbacky, pozastavená funkcia a vyprázdnený stack. */

import { LANES, LANE_NAMES, type LaneId, type LaneState } from "@/lib/scenario/trace-lanes"

const laneOf = (state: LaneState, id: string): LaneId | undefined =>
  LANES.find((lane) => state[lane].some((item) => item.id === id))

/** Funkcia, ktorú v tomto kroku pozastavil `await`. */
const pausedRows = (previous: LaneState, next: LaneState): string[] =>
  next.paused && next.paused !== previous.paused ? [`${next.paused}: pozastavená`] : []

/** Rámce, ktoré na stacku iba pribudnú alebo zmiznú, riadok nedostanú. */
export function lanesDiff(previous: LaneState, next: LaneState): string[] {
  const moved: string[] = []
  const added: string[] = []
  for (const lane of LANES) {
    for (const item of next[lane]) {
      const from = laneOf(previous, item.id)
      if (from && from !== lane) {
        moved.push(`${item.label}: ${LANE_NAMES[from]} → ${LANE_NAMES[lane]}`)
      } else if (!from && lane !== "stack") {
        added.push(`${item.label}: pridaný do ${LANE_NAMES[lane]}`)
      }
    }
  }
  const emptied = previous.stack.length && !next.stack.length ? ["Call Stack: prázdny"] : []
  return [...pausedRows(previous, next), ...moved, ...added, ...emptied]
}
