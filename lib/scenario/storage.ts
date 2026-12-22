/**
 * Scéna nad skutočným úložiskom: krok je úsek kódu. Krok N sa vykoná tak, že sa
 * vyčistia kľúče scény a zobrazený kód beží od začiatku po krok N.
 */

import type { CodeVersions } from "@/lib/code/line-marks"

import { ScenarioError } from "./errors"
import { programCode } from "./model"
import type { Predict, StepMeta } from "./types"
import { checkPredict, STEP_ID } from "./validate"

/** Vstup jedného kroku. */
export interface StorageStepInput {
  id: string
  title: string
  explain: string
  /** Úsek kódu, ktorý krok pridá a vykoná. */
  code: string
  predict?: Predict
  /** Riadok panelu zmien navyše, napríklad keď sa úložisko nezmení. */
  note?: string
  /** Cookie s obmedzenou životnosťou, ktorú krok vytvorí. */
  expires?: { name: string; seconds: number }
  /** Pokus o zápis väčší než limit; ukáže sa merač. */
  attempt?: { label: string; bytes: number; limit: number }
}

/** Hotový krok. */
export interface StorageStep extends StepMeta, Omit<StorageStepInput, "id" | "title"> {}

/** Kľúče, ktoré scéna vytvára a pred prehratím maže. */
export interface OwnKeys {
  local: string[]
  session: string[]
  cookies: string[]
  /** Cesty, na ktorých môžu byť cookies scény. */
  paths: string[]
}

/** Scenár pre `StorageScene`. */
export interface StorageScenario {
  kind: "storage"
  source: string
  code: CodeVersions
  own: OwnKeys
  steps: StorageStep[]
}

/** Zostaví kroky, riadky kódu a overí zápis. */
export function storageScenario({ own, steps }: { own: OwnKeys; steps: StorageStepInput[] }): StorageScenario {
  if (!steps.length) throw new ScenarioError("Scéna úložiska nemá kroky.")
  const seen = new Set<string>()
  const lines: string[] = []
  const ranges = steps.map((step) => {
    const where = `krok „${step.id}“`
    if (!STEP_ID.test(step.id) || seen.has(step.id)) {
      throw new ScenarioError(`${where}: neplatné alebo duplicitné id.`)
    }
    seen.add(step.id)
    if (!step.title.trim() || !step.explain.trim() || !step.code.trim()) {
      throw new ScenarioError(`${where}: chýba title, explain alebo code.`)
    }
    if (step.predict) checkPredict(step.predict, where)
    const added = step.code.split("\n")
    const range = added.map((_, i) => lines.length + i + 1)
    lines.push(...added)
    return { lines: range }
  })
  return { kind: "storage", source: lines.join("\n"), code: programCode(lines, ranges), own, steps }
}

/** Kód pred krokom a kód kroku, oddelené volaním `__mark()`. */
export function replaySource(steps: readonly StorageStep[], index: number): string {
  const before = steps.slice(0, index).map((s) => s.code)
  return [...before, "__mark()", steps[index].code].join("\n")
}
