/** Riadky panelu zmien pruhov: presuny, nové callbacky a vyprázdnený stack. */

import { LANES, LANE_NAMES, type LaneId, type LaneState } from "@/lib/scenario/trace-lanes"

const laneOf = (state: LaneState, id: string): LaneId | undefined =>
  LANES.find((lane) => state[lane].some((item) => item.id === id))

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
        added.push(`+ ${LANE_NAMES[lane]}: ${item.label}`)
      }
    }
  }
  const emptied = previous.stack.length && !next.stack.length ? ["Call Stack: prázdny"] : []
  return [...moved, ...added, ...emptied]
}
