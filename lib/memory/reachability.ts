/** Dosiahnuteľnosť v grafe odkazov: čo sa dá nájsť z premenných (koreňov). */

import { fieldsOf } from "@/lib/diff/trace-diff"
import type { MemoryState, MemoryValue } from "@/lib/scenario/trace-memory"

/** Čísla objektov, ku ktorým vedie cesta odkazov od niektorej premennej. */
export function reachableIds({ vars, objects }: Pick<MemoryState, "vars" | "objects">): Set<string> {
  const found = new Set<string>()
  const visit = (value: MemoryValue) => {
    if (typeof value !== "object" || value === null) return
    const id = String(value.ref)
    if (found.has(id) || !objects[value.ref]) return
    found.add(id)
    fieldsOf(objects[value.ref]).forEach(([, next]) => visit(next))
  }
  Object.values(vars).forEach(visit)
  return found
}
