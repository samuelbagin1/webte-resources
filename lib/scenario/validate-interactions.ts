/** Kontrola ovládačov, ťahateľných čísel a kontajnera: preklep sa prejaví už pri builde. */

import { declaredValue } from "@/lib/edit/edits"
import { numberTokens } from "@/lib/edit/numbers"

import { ScenarioError } from "./errors"
import { isSupportedSelector } from "./html-match"
import type {
  Control,
  ControlOption,
  CssScenarioOptions,
  NumberRange,
} from "./types"

function checkRange(min: number, max: number, where: string): void {
  if (!(min < max)) {
    throw new ScenarioError(`${where}: min musí byť menšie než max.`)
  }
}

const usesTailwind = (control: Control) =>
  control.type === "slider"
    ? !!control.tw
    : control.options.some((o: ControlOption) => typeof o !== "string" && o.tw)

function checkControl(control: Control): void {
  const where = `controls: ${control.selector} ${control.prop}`
  if (!control.selector?.trim() || !control.prop?.trim()) {
    throw new ScenarioError(`${where}: chýba selector alebo prop.`)
  }
  if (control.type === "slider") {
    checkRange(control.min, control.max, where)
  } else if (control.options.length < 2) {
    throw new ScenarioError(`${where}: potrebuje aspoň 2 možnosti.`)
  }
  if (usesTailwind(control) && !isSupportedSelector(control.selector)) {
    throw new ScenarioError(
      `${where}: s Tailwind triedou smie byť selektor iba značka, .trieda, #id a kombinátory.`
    )
  }
}

/** Číslo sa dá ťahať iba v deklarácii, ktorú niektorý krok naozaj má. */
function checkNumber(range: NumberRange, css: readonly string[]): void {
  const where = `numbers: ${range.selector} ${range.prop}`
  checkRange(range.min, range.max, where)
  const found = css.some(
    (step) =>
      numberTokens(declaredValue(step, range.selector, range.prop) ?? "")
        .length > 0
  )
  if (!found) {
    throw new ScenarioError(
      `${where}: žiadny krok nemá túto deklaráciu s číslom.`
    )
  }
}

/** `css` sú kumulatívne CSS krokov. */
export function validateInteractions(
  options: CssScenarioOptions,
  css: readonly string[]
): void {
  options.controls?.forEach(checkControl)
  options.numbers?.forEach((range) => checkNumber(range, css))
  const axis = options.overlay === "flex" || options.overlay === "grid"
  const watched = options.steps.every((s) => s.watch ?? options.watch)
  if (axis && !options.container && !watched) {
    throw new ScenarioError(
      `overlay „${options.overlay}“ potrebuje container (selektor kontajnera) alebo watch.`
    )
  }
}
