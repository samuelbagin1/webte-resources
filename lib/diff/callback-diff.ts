/** Riadky panelu zmien vnorených callbackov: čo sa zavolalo a čo callback dostal. */

import { callText, paramsText, type CallState } from "@/lib/scenario/trace-callbacks"

/** Najprv callback, ktorý prebehol, potom volanie, ktoré spustil. */
export function callbackDiff(previous: CallState, next: CallState): string[] {
  return next.levels.flatMap((level, i) => {
    if (previous.levels[i]?.status === level.status || level.status === "planned") return []
    return level.status === "done"
      ? [`callback ${i + 1} dostal: ${paramsText(level)}`]
      : [`zavolá sa ${callText(level)}`, `setTimeout neskôr zavolá callback ${i + 1}`]
  })
}
