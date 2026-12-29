/**
 * Scéna nad skutočným úložiskom: krok je úsek kódu. Krok N sa vykoná tak, že sa
 * vyčistia kľúče ukážok a zobrazený kód beží od začiatku po krok N.
 */

import type { CodeVersions } from "@/lib/code/line-marks"
import type { DemoArea } from "@/lib/storage/demo"

import { ScenarioError } from "./errors"
import { programCode } from "./model"
import type { StepMeta } from "./types"
import { STEP_ID } from "./validate"

/** Vstup jedného kroku. */
export interface StorageStepInput {
  id: string
  title: string
  explain: string
  /** Úsek kódu, ktorý krok pridá a vykoná. */
  code: string
  /** Cookie s obmedzenou životnosťou, ktorú krok vytvorí. */
  expires?: { name: string; seconds: number }
}

/** Hotový krok. */
export interface StorageStep extends StepMeta, Omit<StorageStepInput, "id" | "title"> {
  /** Riadok kódu (od 1), na ktorom krok vypisuje do konzoly. */
  logLine?: number
}

/** Scenár pre `StorageScene`. */
export interface StorageScenario {
  kind: "storage"
  source: string
  code: CodeVersions
  /** Úložisko, ktoré scéna vysvetľuje; iné model neukáže. */
  area: DemoArea
  /** Cesty, na ktorých môžu byť cookies ukážok; pred krokom sa z nich zmažú. */
  paths: string[]
  steps: StorageStep[]
}

/** Vstup buildera `storageScenario`. */
export type StorageOptions = Pick<StorageScenario, "area" | "paths"> & { steps: StorageStepInput[] }

/** Zostaví kroky, riadky kódu a overí zápis. */
export function storageScenario({ area, paths, steps }: StorageOptions): StorageScenario {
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
    const added = step.code.split("\n")
    const logs = added.flatMap((line, i) => (line.includes("console.log(") ? [lines.length + i + 1] : []))
    if (logs.length > 1) throw new ScenarioError(`${where}: najviac jeden console.log, inak sa nedá určiť riadok výpisu.`)
    const range = added.map((_, i) => lines.length + i + 1)
    lines.push(...added)
    return { lines: range, logLine: logs[0] }
  })
  return { kind: "storage", source: lines.join("\n"), code: programCode(lines, ranges), area, paths, steps: steps.map((step, i) => ({ ...step, logLine: ranges[i].logLine })) }
}

/** Kód od začiatku po krok `index`; pred každým krokom ohlási jeho poradie cez `__step(n)`. */
export function replaySource(steps: readonly StorageStep[], index: number): string {
  return steps.slice(0, index + 1).flatMap((step, i) => [`__step(${i})`, step.code]).join("\n")
}
