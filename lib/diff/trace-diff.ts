/** Riadky panelu zmien z dvoch napísaných stavov trace scenára. */

import type { TraceOutput } from "@/lib/scenario/trace"
import type { MemoryObject, MemoryState, MemoryValue } from "@/lib/scenario/trace-memory"
import type { ScopeBox, ScopeState, ScopeValue } from "@/lib/scenario/trace-scope"

/** `konzola: + "Peter" [Riadok 6]`; rovnaké susedné výpisy spojí (`3×`). */
export function consoleRows(added: readonly TraceOutput[]): string[] {
  const groups: (TraceOutput & { count: number })[] = []
  for (const out of added) {
    const last = groups.at(-1)
    if (last?.line === out.line && last.text === out.text) last.count++
    else groups.push({ ...out, count: 1 })
  }
  return groups.map(
    ({ line, text, count }) =>
      `konzola: + "${text}"${count > 1 ? ` ${count}×` : ""} [Riadok ${line}]`
  )
}

const isRef = (value: unknown): value is { ref: number } =>
  typeof value === "object" && value !== null && "ref" in value

/** Hodnota tak, ako ju ukazuje diagram a panel: `"Anna"`, `10`, `→ #2`. */
export function formatValue(value: MemoryValue): string {
  if (isRef(value)) return `→ #${value.ref}`
  return typeof value === "string" ? `"${value}"` : String(value)
}

/** Dvojice kľúč, hodnota objektu aj poľa. */
export function fieldsOf(object: MemoryObject): [string, MemoryValue][] {
  return Object.entries(object) as [string, MemoryValue][]
}

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)

const fieldName = (object: MemoryObject, id: string, key: string) =>
  Array.isArray(object) ? `#${id}[${key}]` : `#${id}.${key}`

function variableRow(name: string, previous: MemoryState, next: MemoryState): string[] {
  const value = next.vars[name]
  const had = name in previous.vars
  const before = previous.vars[name]
  if (had && same(before, value)) return []
  if (had) return [`${name}: ${formatValue(before)} ${isRef(value) ? "⇒" : "→"} ${formatValue(value)}`]
  if (!isRef(value)) return [`+ ${name} = ${formatValue(value)}`]
  const existed = String(value.ref) in previous.objects
  return [`${name} → #${value.ref} (${existed ? "žiadny nový objekt" : "nový objekt"})`]
}

function changedFields(id: string, state: MemoryState, next: MemoryObject): string[] {
  const previous = state.objects[id]
  const text = (value: MemoryValue) =>
    isRef(value) && !(String(value.ref) in state.objects)
      ? `${formatValue(value)} (nový objekt)`
      : formatValue(value)
  const before = Object.fromEntries(fieldsOf(previous))
  return fieldsOf(next).flatMap(([key, value]) => {
    const name = fieldName(next, id, key)
    if (!(key in before)) {
      return [`+ ${name} ${isRef(value) ? "" : "= "}${text(value)}`]
    }
    return same(before[key], value) ? [] : [`${name}: ${formatValue(before[key])} → ${text(value)}`]
  })
}

/** Nový objekt: odkiaľ naň vedie odkaz (ak nie z premennej) a ktoré objekty zdieľa. */
function newObject(id: string, previous: MemoryState, next: MemoryState): string[] {
  const direct = Object.values(next.vars).some((v) => isRef(v) && String(v.ref) === id)
  const [parent] = Object.entries(next.objects).flatMap(([owner, object]) =>
    fieldsOf(object).flatMap(([key, value]) =>
      isRef(value) && String(value.ref) === id ? [{ owner, name: fieldName(object, owner, key) }] : []
    )
  )
  // Odkaz z premennej alebo z poľa pôvodného objektu už má vlastný riadok.
  const covered = direct || (!!parent && parent.owner in previous.objects)
  const own = covered ? [] : [`+ objekt #${id}${parent ? ` (${parent.name})` : ""}`]
  const object = next.objects[id]
  const shared = fieldsOf(object).flatMap(([key, value]) =>
    isRef(value) && String(value.ref) in previous.objects
      ? [`${fieldName(object, id, key)} → #${value.ref} (zdieľaný, bez kópie)`]
      : []
  )
  return [...own, ...shared]
}

/** Rozdiel pamäte: premenné, zmenené polia, nové a zdieľané objekty. */
export function memoryDiff(previous: MemoryState, next: MemoryState): string[] {
  const ids = Object.keys(next.objects)
  return [
    ...Object.keys(next.vars).flatMap((name) => variableRow(name, previous, next)),
    ...ids
      .filter((id) => id in previous.objects)
      .flatMap((id) => changedFields(id, previous, next.objects[id])),
    ...ids
      .filter((id) => !(id in previous.objects))
      .flatMap((id) => newObject(id, previous, next)),
  ]
}

/** Text hodnoty premennej v scope. */
export function scopeValue(value: ScopeValue): string {
  return typeof value === "string" ? value : `ƒ ${value.fn} → scope #${value.scope}`
}

/** Názov scope v paneli: `global` alebo `#2 pozdrav()`. */
export function scopeName(scope: ScopeBox): string {
  return scope.id === "g" ? "global" : `#${scope.id} ${scope.label}`
}

const scopeWhere = (scope: ScopeBox) => (scope.id === "g" ? "global" : `#${scope.id}`)

/** Zmeny premenných; samotná definícia funkcie (`ƒ`) sa neuvádza. */
function scopeVariables(before: ScopeBox | undefined, scope: ScopeBox): string[] {
  return Object.entries(scope.vars).flatMap(([name, value]) => {
    const old = before?.vars[name]
    if (old === undefined) {
      return value === "ƒ" ? [] : [`${scopeWhere(scope)}: ${name} = ${scopeValue(value)}`]
    }
    return same(old, value) ? [] : [`${scopeWhere(scope)}: ${name} ${scopeValue(old)} → ${scopeValue(value)}`]
  })
}

/** Nová oblasť v jednom riadku: premenné a kto ju drží. */
function createdRow(scope: ScopeBox): string {
  const vars = Object.entries(scope.vars).map(([name, value]) => `${name} = ${scopeValue(value)}`)
  const parts = [...vars, ...(scope.keptBy ? [`drží ho ${scope.keptBy}`] : [])]
  return `+ scope ${scopeName(scope)}${parts.length ? `: ${parts.join(", ")}` : ""}`
}

function goneRows(previous: ScopeState, next: ScopeState): string[] {
  const gone = previous.scopes.filter((s) => !next.scopes.some((n) => n.id === s.id))
  if (gone.length > 1) return [`− scope ${gone.map(scopeWhere).join(", ")}`]
  return gone.map((s) => `− scope ${scopeName(s)}`)
}

/** Cesta hľadania mena od vnútorného scope po ten, kde sa našlo. */
function lookupRow({ scopes, lookup }: ScopeState): string[] {
  if (!lookup) return []
  const path = lookup.path.map((id) => scopes.find((s) => s.id === id)!)
  const tdz = path.at(-1)!.vars[lookup.name] === "TDZ"
  const result = lookup.missing ? "nenájdené" : `nájdené${tdz ? ", neinicializované" : ""}`
  return [`${lookup.name}: ${path.map((s) => s.label).join(" → ")} (${result})`]
}

/** Rozdiel scope: hľadanie, držané, zaniknuté a nové oblasti a zmenené premenné. */
export function scopeDiff(previous: ScopeState, next: ScopeState): string[] {
  const before = (scope: ScopeBox) => previous.scopes.find((s) => s.id === scope.id)
  const created = next.scopes.filter((s) => !before(s) && s.id !== "g")
  const known = next.scopes.filter((s) => !created.includes(s))
  const kept = known.flatMap((s) =>
    s.keptBy && !before(s)?.keptBy ? [`scope ${scopeName(s)}: ostáva, drží ho ${s.keptBy}`] : []
  )
  return [
    ...lookupRow(next),
    ...kept,
    ...goneRows(previous, next),
    ...created.map(createdRow),
    ...known.flatMap((s) => scopeVariables(before(s), s)),
  ]
}
