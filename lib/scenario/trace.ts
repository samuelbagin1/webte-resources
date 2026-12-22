/**
 * Trace scenár (PLAN §6.9, ADR 0003): vopred napísané stavy po krokoch. Engine
 * stav nečíta; jeho porovnanie dodáva pohľad (`TraceView`) daného vizualizéra
 * a zhodu so skutočným behom kontroluje funkcia `verify`.
 */

import type { CodeVersions } from "@/lib/code/line-marks"
import { consoleRows } from "@/lib/diff/trace-diff"

import { ScenarioError } from "./errors"
import type { Predict, StepMeta } from "./types"
import { checkPredict, STEP_ID } from "./validate"

/** Výpis konzoly: číslo riadku kódu (od 1) a text. */
export interface TraceOutput {
  line: number
  text: string
}

/** Pohľad vizualizéra: čo je jeho stav a ako sa dva stavy líšia. */
export interface TraceView<S> {
  /** Kľúč, podľa ktorého komponent scény vyberie vizualizér. */
  kind: string
  /** Stav pred prvým krokom. */
  empty: S
  /** Riadky panelu zmien medzi dvoma stavmi. */
  diff(previous: S, next: S): string[]
}

/** Zapísaná hodnota premennej po kroku; funkcia je iba označená. */
export type RunValue = string | number | boolean | null | undefined | { ref: number } | { fn: true }

/** Snímka pamäte po kroku: premenné a objekty podľa poradového čísla. */
export interface TraceSnapshot {
  vars: Record<string, RunValue>
  objects: Record<number, { array: boolean; fields: Record<string, RunValue> }>
}

/**
 * Udalosť behu v poradí, v akom nastala: naplánovanie callbacku, jeho spustenie
 * s hodnotami a výpis. `line` je riadok volania, ktoré callback naplánovalo.
 */
export type RunEvent =
  | { type: "queue"; queue: "micro" | "timer"; line: number }
  | { type: "start"; queue: "micro" | "timer"; line: number }
  | { type: "end"; line: number; input: string; output: string; threw: boolean }
  | { type: "log"; line: number; text: string }

/** Výsledok skutočného behu kódu. */
export interface TraceRun {
  console: TraceOutput[]
  /** `snapshots[n]`: stav po kroku `n` (iba ak ho `verify` žiada). */
  snapshots: TraceSnapshot[]
  /** Poradie plánovania a spúšťania callbackov (iba ak ho `verify` žiada). */
  events?: RunEvent[]
}

/** Hotový krok trace scény. */
export interface TraceStep<S> extends StepMeta {
  /** Riadky kódu kroku, od 1. */
  lines: number[]
  state: S
  /** Výpisy, ktoré pribudli v tomto kroku. */
  added: TraceOutput[]
  /** Všetky výpisy po tomto kroku. */
  log: TraceOutput[]
  /** Riadky panelu zmien. */
  rows: string[]
}

/** Dáta scény bez funkcií: smú prejsť do klientskych komponentov. */
export interface TraceData<S = unknown> {
  kind: "trace"
  view: string
  source: string
  code: CodeVersions
  /** `const`, `let` alebo `var` premenných deklarovaných na najvyššej úrovni. */
  declarations: Record<string, string>
  empty: S
  steps: TraceStep<S>[]
}

/** Porovná zapísaný trace so skutočným behom a vráti zoznam rozdielov. */
export interface TraceVerify<S = unknown> {
  (scenario: TraceData<S>, run: TraceRun): string[]
  /** Beh má po každom kroku zapísať snímku premenných. */
  snapshots?: boolean
  /** Beh má zaznamenať plánovanie a spúšťanie callbackov. */
  events?: boolean
  /** Globálne objekty (`window`), ktoré beh nahradí prázdnym objektom a zapíše do snímok. */
  roots?: readonly string[]
}

/** Trace scenár tak, ako ho exportuje `.steps.ts`. */
export interface TraceScenario<S = unknown> extends TraceData<S> {
  verify?: TraceVerify<S>
}

/** Vstup jedného kroku. */
export interface TraceStepInput<S> {
  id: string
  title: string
  explain: string
  /** Riadky kódu, ktoré krok vykoná alebo zavedie, od 1. */
  lines: number[]
  /** Úplný stav po kroku. */
  state: S
  log?: TraceOutput[]
  /** Autorské riadky panelu zmien pred vypočítanými. */
  note?: string[]
  predict?: Predict
}

/** Vstup buildera `traceScenario`. */
export interface TraceOptions<S> {
  view: TraceView<S>
  code: string
  steps: TraceStepInput<S>[]
  verify?: TraceVerify<S>
}

function checkStep<S>(step: TraceStepInput<S>, lineCount: number, seen: Set<string>) {
  const where = `krok „${step.id}“`
  if (!STEP_ID.test(step.id) || seen.has(step.id)) {
    throw new ScenarioError(`${where}: neplatné alebo duplicitné id.`)
  }
  seen.add(step.id)
  if (!step.title.trim() || !step.explain.trim()) {
    throw new ScenarioError(`${where}: chýba title alebo explain.`)
  }
  const outside = step.lines.some((l) => !Number.isInteger(l) || l < 1 || l > lineCount)
  if (!step.lines.length || outside) {
    throw new ScenarioError(`${where}: lines musia byť čísla riadkov 1–${lineCount}.`)
  }
  if (step.predict) checkPredict(step.predict, where)
}

/** Riadok patrí kroku, ktorý ho prvý použije; nepoužité (zátvorky) predošlému riadku. */
function introduced(lines: string[], steps: { lines: number[] }[]): number[] {
  let previous = 0
  return lines.map((_, i) => {
    const at = steps.findIndex((s) => s.lines.includes(i + 1))
    if (at >= 0) previous = at
    return previous
  })
}

function declarationsOf(lines: string[]): Record<string, string> {
  return Object.fromEntries(
    lines.flatMap((line) => {
      const match = /^(const|let|var)\s+([A-Za-z_$][\w$]*)/.exec(line)
      return match ? [[match[2], match[1]]] : []
    })
  )
}

function buildSteps<S>({ view, steps }: TraceOptions<S>): TraceStep<S>[] {
  let previous = view.empty
  let log: TraceOutput[] = []
  return steps.map(({ note = [], log: added = [], ...step }) => {
    const rows = [...note, ...view.diff(previous, step.state), ...consoleRows(added)]
    if (!rows.length) {
      throw new ScenarioError(`Krok „${step.id}“: panel zmien by bol prázdny, doplň note.`)
    }
    previous = step.state
    log = [...log, ...added]
    return { ...step, added, log, rows }
  })
}

/** Zostaví kroky, značky riadkov a riadky panelu zmien trace scény. */
export function traceScenario<S>(options: TraceOptions<S>): TraceScenario<S> {
  const lines = options.code.split("\n")
  if (!options.code.trim() || !options.steps.length) {
    throw new ScenarioError("trace potrebuje kód a aspoň jeden krok.")
  }
  const seen = new Set<string>()
  options.steps.forEach((step) => checkStep(step, lines.length, seen))
  return {
    kind: "trace",
    view: options.view.kind,
    source: options.code,
    code: {
      lines,
      introducedAt: introduced(lines, options.steps),
      focusAt: options.steps.map((s) => s.lines.map((l) => l - 1)),
    },
    declarations: declarationsOf(lines),
    empty: options.view.empty,
    steps: buildSteps(options),
    verify: options.verify,
  }
}
