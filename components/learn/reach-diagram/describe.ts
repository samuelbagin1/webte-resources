import { reachName } from "@/lib/diff/reach-diff"
import { fieldsOf, formatValue } from "@/lib/diff/trace-diff"
import { reachableIds } from "@/lib/memory/reachability"
import type { MemoryValue } from "@/lib/scenario/trace-memory"
import type { ReachState } from "@/lib/scenario/trace-reach"

const text = (value: MemoryValue) =>
  typeof value === "object" && value ? `odkaz na #${value.ref}` : formatValue(value)

/** Textová podoba grafu pre čítače obrazovky. */
export function describeReach(state: ReachState): string[] {
  const alive = reachableIds(state)
  const roots = Object.entries(state.vars)
    .filter(([name]) => name !== "window")
    .map(([name, value]) => `Koreň ${name}: ${text(value)}.`)
  const objects = Object.entries(state.objects).map(([id, object]) => {
    const fields = fieldsOf(object).map(([key, value]) => `${key}: ${text(value)}`).join(", ")
    const status = alive.has(id) ? "dosiahnuteľný" : "nedosiahnuteľný"
    const title = id === "0" ? "Koreň window" : `${reachName(state, id)}, ${status}`
    return `${title}${fields ? `: ${fields}` : ""}.`
  })
  return [...roots, ...objects]
}
