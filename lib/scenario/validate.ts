/** Kontrola vstupu `cssScenario`: jasné chyby namiesto tichého zlého scenára. */

import { ScenarioError } from "./errors"
import { OVERLAY_KINDS } from "./overlay"
import type { CssScenarioOptions, CssStep, Predict } from "./types"

/** Povolené id kroku: ide do URL, preto iba malé písmená, číslice a pomlčky. */
export const STEP_ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

/** Overí otázku predpovede, možnosti a index správnej odpovede. */
export function checkPredict(predict: Predict, where: string): void {
  const { options, answer } = predict
  if (predict.question.trim() === "") {
    throw new ScenarioError(`${where}: predict.question je prázdne.`)
  }
  if (options.length < 2) {
    throw new ScenarioError(`${where}: predict potrebuje aspoň 2 možnosti.`)
  }
  if (!Number.isInteger(answer) || answer < 0 || answer >= options.length) {
    throw new ScenarioError(
      `${where}: predict.answer (${answer}) mimo možností 0–${options.length - 1}.`
    )
  }
}

const REQUIRED = [
  ["title", "chýba title."],
  ["explain", "chýba explain."],
] as const

function checkStep(step: CssStep, index: number, seen: Set<string>): void {
  const where = `krok #${index + 1}${step.id ? ` „${step.id}“` : ""}`
  if (!STEP_ID.test(step.id ?? "")) {
    throw new ScenarioError(
      `${where}: neplatné id „${step.id}“ (povolené sú malé písmená, číslice a pomlčky).`
    )
  }
  if (seen.has(step.id)) {
    throw new ScenarioError(`${where}: duplicitné id „${step.id}“.`)
  }
  seen.add(step.id)
  checkContentOf(step, where)
  if (step.predict) checkPredict(step.predict, where)
}

/** Povinné texty a aspoň jedna zmena (CSS alebo atribúty). */
function checkContentOf(step: CssStep, where: string): void {
  for (const [field, label] of REQUIRED) {
    if (!step[field]?.trim()) {
      throw new ScenarioError(`${where}: ${label}`)
    }
  }
  if (!step.css?.trim() && !step.attrs && !step.add && !step.changes) {
    throw new ScenarioError(`${where}: css je prázdne.`)
  }
}

/** `add` mení HTML, preto sa nedá miešať s triedami a atribútmi. */
function checkAdd(steps: CssStep[]): void {
  if (!steps.some((s) => s.add)) return
  if (steps.some((s) => s.tw || s.attrs)) {
    throw new ScenarioError("add sa nedá kombinovať s tw ani attrs.")
  }
}

/** Skontroluje celý vstup scenára; pri prvej chybe vyhodí `ScenarioError`. */
export function validateOptions(options: CssScenarioOptions): void {
  if (!options.html?.trim()) throw new ScenarioError("html je prázdne.")
  if (!options.steps?.length)
    throw new ScenarioError("scenár nemá žiadne kroky.")
  if (options.overlay && !OVERLAY_KINDS.includes(options.overlay)) {
    throw new ScenarioError(
      `neznámy overlay „${options.overlay}“ (povolené: ${OVERLAY_KINDS.join(", ")}).`
    )
  }
  const seen = new Set<string>()
  options.steps.forEach((step, i) => checkStep(step, i, seen))
  checkAdd(options.steps)
}
