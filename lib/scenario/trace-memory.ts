/**
 * Pohľad `memory`: premenné, objekty a odkazy (model, nie mapa pamäte enginu).
 * `verifyMemory` porovná po každom kroku hodnoty aj identitu objektov.
 */

import { fieldsOf, formatValue, memoryDiff } from "@/lib/diff/trace-diff"

import type { RunValue, TraceData, TraceRun, TraceSnapshot, TraceView, TraceVerify } from "./trace"
import { consoleProblems } from "./trace-verify"

/** Primitívna hodnota alebo odkaz na objekt s daným číslom. */
export type MemoryValue = string | number | boolean | null | undefined | { ref: number }

/** Objekt alebo pole; poradie kľúčov sa kontroluje. */
export type MemoryObject = MemoryValue[] | Record<string, MemoryValue>

/** Stav pamäte po kroku. */
export interface MemoryState {
  vars: Record<string, MemoryValue>
  objects: Record<string, MemoryObject>
}

/** Odkaz na objekt `#id`. */
export const ref = (id: number) => ({ ref: id })

/** Pohľad pre `traceScenario`. */
export const memoryView: TraceView<MemoryState> = {
  kind: "memory",
  empty: { vars: {}, objects: {} },
  diff: memoryDiff,
}

/** Textová podoba diagramu pre čítače obrazovky. */
export function describeMemory({ vars, objects }: MemoryState): string[] {
  const variables = Object.entries(vars).map(
    ([name, value]) => `Premenná ${name}: ${describeValue(value)}.`
  )
  const cards = Object.entries(objects).map(([id, object]) => {
    const fields = fieldsOf(object).map(([key, value]) => `${key}: ${describeValue(value)}`)
    const kind = Array.isArray(object) ? "pole" : "objekt"
    return `${kind} #${id}: ${fields.join(", ")}.`
  })
  return [...variables, ...cards]
}

const describeValue = (value: MemoryValue) =>
  typeof value === "object" && value ? `odkaz na #${value.ref}` : formatValue(value)

/** Priradenie čísel trace ku skutočným objektom, spoločné pre celý beh. */
type Bijection = { toRun: Map<number, number>; toTrace: Map<number, number> }

type Walk = {
  state: MemoryState
  snapshot: TraceSnapshot
  ids: Bijection
  seen: Set<number>
  problems: string[]
}

function match(walk: Walk, written: MemoryValue, actual: RunValue, path: string): void {
  const isRef = typeof written === "object" && written !== null
  if (!isRef) {
    if (!Object.is(written, actual)) walk.problems.push(`${path}: trace ${String(written)}, beh ${JSON.stringify(actual)}`)
    return
  }
  if (typeof actual !== "object" || actual === null || !("ref" in actual)) {
    walk.problems.push(`${path}: trace má odkaz #${written.ref}, beh nie`)
    return
  }
  matchObject(walk, written.ref, actual.ref, path)
}

function sameIdentity({ toRun, toTrace }: Bijection, id: number, serial: number) {
  if ((toRun.get(id) ?? serial) !== serial || (toTrace.get(serial) ?? id) !== id) return false
  toRun.set(id, serial)
  toTrace.set(serial, id)
  return true
}

function matchObject(walk: Walk, id: number, serial: number, path: string): void {
  if (!sameIdentity(walk.ids, id, serial)) {
    walk.problems.push(`${path}: #${id} nie je ten istý objekt ako v behu`)
    return
  }
  if (walk.seen.has(id)) return
  walk.seen.add(id)
  const written = walk.state.objects[id]
  const actual = walk.snapshot.objects[serial]
  const keys = written ? Object.keys(written) : []
  if (!written || Array.isArray(written) !== actual.array || keys.join() !== Object.keys(actual.fields).join()) {
    walk.problems.push(`${path}: tvar objektu #${id} sa líši od behu`)
    return
  }
  for (const [key, value] of fieldsOf(written)) match(walk, value, actual.fields[key], `#${id}.${key}`)
}

const isData = (value: RunValue) => !(typeof value === "object" && value !== null && "fn" in value)

function stepProblems(state: MemoryState, snapshot: TraceSnapshot, ids: Bijection, names: string[]) {
  const walk: Walk = { state, snapshot, ids, seen: new Set(), problems: [] }
  const all = new Set([...names, ...Object.keys(state.vars)])
  for (const name of all) {
    const declared = name in snapshot.vars && isData(snapshot.vars[name])
    if (declared !== name in state.vars) {
      walk.problems.push(`${name}: ${declared ? "v behu je, v trace chýba" : "v trace je, v behu nie"}`)
    } else if (declared) {
      match(walk, state.vars[name], snapshot.vars[name], name)
    }
  }
  const ghosts = Object.keys(state.objects).filter((id) => !walk.seen.has(Number(id)))
  return [...walk.problems, ...ghosts.map((id) => `objekt #${id} nie je dostupný z premenných`)]
}

function memoryProblems(scenario: TraceData<MemoryState>, run: TraceRun): string[] {
  const ids: Bijection = { toRun: new Map(), toTrace: new Map() }
  const names = Object.keys(scenario.declarations)
  const states = scenario.steps.flatMap((step, i) => {
    const snapshot = run.snapshots[i]
    if (!snapshot) return [`krok „${step.id}“: beh nedošiel na koniec kroku`]
    return stepProblems(step.state, snapshot, ids, names).map((p) => `krok „${step.id}“: ${p}`)
  })
  return [...consoleProblems(scenario, run), ...states]
}

/** `verify` diagramu pamäte: výpisy a po každom kroku hodnoty a identita objektov. */
export const verifyMemory: TraceVerify<MemoryState> = Object.assign(memoryProblems, { snapshots: true })
