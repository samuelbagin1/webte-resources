/** Riadky panelu zmien grafu dosiahnuteľnosti: odkazy, nové, nedosiahnuteľné, uvoľnené. */

import { reachableIds } from "@/lib/memory/reachability"
import type { ReachState } from "@/lib/scenario/trace-reach"
import type { MemoryValue } from "@/lib/scenario/trace-memory"

import { fieldsOf, formatValue } from "./trace-diff"

const value = (v: MemoryValue) =>
  typeof v === "object" && v ? `#${v.ref}` : formatValue(v)

/** `#3 user`; meno pochádza z rozloženia scény. */
export function reachName(state: ReachState, id: string): string {
  return `#${id} ${state.places[id]?.name ?? ""}`.trim()
}

const list = (state: ReachState, ids: string[]) => ids.map((id) => reachName(state, id)).join(", ")

/** Zmena jedného odkazu; `label` je meno premennej alebo `objekt.pole`. */
function edgeRow(label: string, before: MemoryValue, after: MemoryValue, existed: boolean): string[] {
  if (existed && JSON.stringify(before) === JSON.stringify(after)) return []
  return existed ? [`${label}: ${value(before)} → ${value(after)}`] : [`+ ${label} → ${value(after)}`]
}

/** Odkazy z premenných a z polí objektov, ktoré existovali už pred krokom. */
function edgeRows(previous: ReachState, next: ReachState): string[] {
  const vars = Object.entries(next.vars).flatMap(([name, after]) =>
    name === "window" ? [] : edgeRow(name, previous.vars[name], after, name in previous.vars)
  )
  const fields = Object.entries(next.objects).flatMap(([id, object]) => {
    const old = previous.objects[Number(id)]
    if (!old) return []
    const before = Object.fromEntries(fieldsOf(old))
    return fieldsOf(object).flatMap(([key, after]) =>
      edgeRow(`${next.places[id].name}.${key}`, before[key], after, key in before)
    )
  })
  return [...vars, ...fields]
}

function markRows(state: ReachState): string[] {
  const alive = reachableIds(state)
  const ids = Object.keys(state.objects).filter((id) => id !== "0")
  const dead = ids.filter((id) => !alive.has(id))
  return [
    `mark: označené ${list(state, ids.filter((id) => alive.has(id)))}`,
    ...(dead.length ? [`neoznačené: ${list(state, dead)}`] : []),
  ]
}

function sweepRows(previous: ReachState, next: ReachState): string[] {
  const gone = Object.keys(previous.objects).filter((id) => !(id in next.objects))
  const count = (state: ReachState) => Object.keys(state.objects).length - 1
  return [`− uvoľnené: ${list(previous, gone)}`, `objekty v pamäti: ${count(previous)} → ${count(next)}`]
}

/** Rozdiel dvoch stavov grafu. */
export function reachDiff(previous: ReachState, next: ReachState): string[] {
  if (next.phase === "mark") return markRows(next)
  if (next.phase === "sweep") return sweepRows(previous, next)
  const added = Object.keys(next.objects).filter((id) => !(id in previous.objects))
  const before = reachableIds(previous)
  const after = reachableIds(next)
  const lost = [...before].filter((id) => !after.has(id) && id in next.objects)
  return [
    ...edgeRows(previous, next),
    ...(added.length ? [`+ objekty: ${list(next, added)}`] : []),
    ...(lost.length ? [`nedosiahnuteľné: ${list(next, lost)}`] : []),
  ]
}
