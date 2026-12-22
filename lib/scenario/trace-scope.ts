/**
 * Pohľad `scope`: vnorené oblasti platnosti, ich premenné a hľadanie mena
 * zvnútra von. Model zapísaný autorom; overiť sa dajú iba výpisy a chyby.
 */

import { scopeDiff, scopeName, scopeValue } from "@/lib/diff/trace-diff"

import type { TraceView } from "./trace"

/** Zobrazená hodnota, alebo funkcia s väzbou na scope, v ktorom vznikla. */
export type ScopeValue = string | { fn: string; scope: string }

/** Jedna oblasť platnosti; `parent` je lexikálne nadradená oblasť. */
export interface ScopeBox {
  id: string
  label: string
  parent?: string
  vars: Record<string, ScopeValue>
  /** Kto drží oblasť dostupnú po skončení volania. */
  keptBy?: string
}

/** Stav po kroku. `lookup.path` ide od miesta použitia smerom von. */
export interface ScopeState {
  scopes: ScopeBox[]
  lookup?: { name: string; path: string[]; missing?: boolean }
}

/** Pohľad pre `traceScenario`. */
export const scopeView: TraceView<ScopeState> = {
  kind: "scope",
  empty: { scopes: [] },
  diff: scopeDiff,
}

/** Textová podoba diagramu pre čítače obrazovky. */
export function describeScopes({ scopes }: ScopeState): string[] {
  return scopes.map((scope) => {
    const parent = scopes.find((s) => s.id === scope.parent)
    const vars = Object.entries(scope.vars).map(([name, value]) => `${name} ${scopeValue(value)}`)
    const inside = parent ? `, vnorený v ${scopeName(parent)}` : ""
    const kept = scope.keptBy ? `, drží ho ${scope.keptBy}` : ""
    return `Scope ${scopeName(scope)}${inside}${kept}: ${vars.join(", ") || "bez premenných"}.`
  })
}
