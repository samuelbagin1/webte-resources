/**
 * Scéna nad modelom: kód, stavy po krokoch a ručne napísané riadky panelu zmien.
 * Na rozdiel od trace scény sa kód nespúšťa vo `vm` (používa `fetch`, XHR alebo
 * knižnicu); ak sa dá overiť, overí ho `verify`.
 */

import type { CodeVersions } from "@/lib/code/line-marks"

import { ScenarioError } from "./errors"
import type { TraceOutput } from "./trace"
import type { StepMeta } from "./types"
import { STEP_ID } from "./validate"

/** Vstup jedného kroku. */
export interface ModelStepInput<S> {
  id: string
  title: string
  explain: string
  /** Riadky kódu kroku, od 1. */
  lines: number[]
  /** Úplný stav po kroku. */
  state: S
  /** Riadky panelu „Čo sa zmenilo“. */
  rows: string[]
  /** Výpisy, ktoré v kroku pribudli. */
  log?: TraceOutput[]
}

/** Hotový krok. */
export interface ModelStep<S> extends StepMeta {
  explain: string
  lines: number[]
  state: S
  rows: string[]
  added: TraceOutput[]
  log: TraceOutput[]
}

/** Samostatný kód jednej strany porovnania. */
export interface CodePane {
  label: string
  source: string
  code: CodeVersions
}

/** Dáta scény bez funkcií: smú prejsť do klientskych komponentov. */
export interface ModelData<S = unknown> {
  kind: "model"
  /** Kľúč vizualizéra. */
  view: string
  source: string
  code: CodeVersions
  /** HTML, ktorý kód predpokladá; ukáže sa v druhej záložke. */
  html?: string
  /** Kódy vedľa seba namiesto jedného panelu; `code` je potom ich spojenie. */
  panes?: CodePane[]
  empty: S
  steps: ModelStep<S>[]
}

/** Scenár tak, ako ho exportuje `.steps.ts`. */
export interface ModelScenario<S = unknown> extends ModelData<S> {
  /** Spustí zobrazený kód s náhradným prostredím a vráti rozdiely oproti krokom. */
  verify?: (scenario: ModelData<S>) => Promise<string[]>
}

/** Vstup buildera `modelScenario`. */
export interface ModelOptions<S> {
  view: string
  code: string
  html?: string
  empty: S
  steps: ModelStepInput<S>[]
  verify?: ModelScenario<S>["verify"]
}

function checkStep<S>(step: ModelStepInput<S>, lineCount: number, seen: Set<string>) {
  const where = `krok „${step.id}“`
  if (!STEP_ID.test(step.id) || seen.has(step.id)) {
    throw new ScenarioError(`${where}: neplatné alebo duplicitné id.`)
  }
  seen.add(step.id)
  if (!step.title.trim() || !step.explain.trim() || !step.rows.length) {
    throw new ScenarioError(`${where}: chýba title, explain alebo rows.`)
  }
  if (!step.lines.length || step.lines.some((l) => l < 1 || l > lineCount)) {
    throw new ScenarioError(`${where}: lines musia byť čísla riadkov 1–${lineCount}.`)
  }
}

/**
 * Riadky kódu platia od začiatku (celý program existuje), kroky ich iba
 * zvýrazňujú; klik na riadok skočí na prvý krok, ktorý ho používa.
 */
export function programCode(lines: string[], steps: { lines: number[] }[]): CodeVersions {
  return {
    lines,
    introducedAt: lines.map(() => -1),
    jumpAt: lines.map((_, i) => steps.findIndex((s) => s.lines.includes(i + 1))),
    focusAt: steps.map((s) => s.lines.map((l) => l - 1)),
  }
}

/** Overí kroky a zostaví scenár. */
export function modelScenario<S>({ view, code, html, empty, steps, verify }: ModelOptions<S>): ModelScenario<S> {
  const lines = code.split("\n")
  if (!code.trim() || !steps.length) throw new ScenarioError("Scéna potrebuje kód a aspoň jeden krok.")
  const seen = new Set<string>()
  let log: TraceOutput[] = []
  const built = steps.map((step) => {
    checkStep(step, lines.length, seen)
    const { log: added = [], ...rest } = step
    log = [...log, ...added]
    return { ...rest, added, log }
  })
  return { kind: "model", view, source: code, code: programCode(lines, steps), html, empty, steps: built, verify }
}
