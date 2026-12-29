/**
 * Pohľad `callbacks`: vnorené volania funkcie, ktorá výsledok odovzdá callbacku
 * `(chyba, hodnota)`. Každá úroveň nesie argument volania a parametre callbacku.
 */

import { callbackDiff } from "@/lib/diff/callback-diff"

import type { TraceView } from "./trace"

/** `planned`: volanie je iba zapísané; `waiting`: zavolané, callback ešte nebežal. */
export type CallStatus = "planned" | "waiting" | "done"

/** Jedno volanie a jeho callback. */
export interface CallLevel {
  fn: string
  /** Argument tak, ako je zapísaný v kóde. */
  source: string
  /** Vyhodnotený argument. */
  arg: string
  /** Mená parametrov callbacku: chyba a výsledok. */
  params: readonly [string, string]
  /** Hodnoty parametrov, keď callback beží. */
  values: readonly [string, string]
  status: CallStatus
}

/** Stav po kroku. */
export interface CallState {
  levels: CallLevel[]
  /** Príkaz v tele volanej funkcie, ktorý callback naplánuje. */
  body?: string
  /** Príkaz v najhlbšom callbacku a či už prebehol. */
  last?: { code: string; done: boolean }
  /** Krok hovorí o vetvách s chybou; diagram ich zvýrazní. */
  errors?: boolean
}

/** Pohľad pre `traceScenario`. */
export const callbacksView: TraceView<CallState> = { kind: "callbacks", empty: { levels: [] }, diff: callbackDiff }

/** Parametre callbacku s hodnotami; kým nebežal, hodnota je `?`. */
export function paramsOf({ params, values, status }: CallLevel): { name: string; value: string }[] {
  return params.map((name, i) => ({ name, value: status === "done" ? values[i] : "?" }))
}

/** `e1 = null, meno = "Anna"` */
export const paramsText = (level: CallLevel) => paramsOf(level).map((p) => `${p.name} = ${p.value}`).join(", ")

/** Volanie s vyhodnoteným argumentom; plánované tak, ako je v kóde. */
export const callText = ({ fn, source, arg, status }: CallLevel) => `${fn}(${status === "planned" ? source : arg})`

/** Textová podoba diagramu pre čítače obrazovky. */
export function describeCalls({ levels, last, body }: CallState): string[] {
  const text = { planned: "ešte sa nezavolalo", waiting: "zavolané, callback čaká", done: "callback prebehol" }
  return [
    ...levels.map((level, i) => {
      const values = level.status === "done" ? `: ${paramsText(level)}` : ""
      const inside = body ? ` Vnútri ${level.fn}: ${body}.` : ""
      return `${i + 1}. ${callText(level)}: ${text[level.status]}${values}.${inside} Ak ${level.params[0]} nie je null, vypíše sa chyba a postup skončí.`
    }),
    ...(last ? [`Nakoniec ${last.code}: ${last.done ? "prebehlo" : "ešte neprebehlo"}.`] : []),
  ]
}
