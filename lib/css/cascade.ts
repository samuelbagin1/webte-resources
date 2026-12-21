/**
 * Kaskáda pre jednu vlastnosť jedného prvku: poradie síl je `!important`,
 * inline štýl, špecificita a nakoniec poradie v kóde.
 */

import {
  compareSpecificity,
  specificityOf,
  specificityText,
  type Specificity,
} from "./specificity"

/** Jedna súťažiaca deklarácia; pravidlá sú v poradí, v akom sú v kóde. */
export interface CascadeRule {
  /** Selektor pravidla (pri `inline` sa nepoužije na výpočet). */
  selector: string
  /** Hodnota; smie končiť `!important`. */
  value: string
  /** Deklarácia z atribútu `style`. */
  inline?: boolean
}

/** Vyhodnotená deklarácia. */
export interface RankedRule {
  selector: string
  /** Hodnota bez `!important`. */
  value: string
  important: boolean
  inline: boolean
  specificity: Specificity
  /** Poradie v kóde od 1. */
  order: number
  winner: boolean
  /** Prečo vyhral, resp. prečo prehral s víťazom. */
  reason: string
}

type Unranked = Omit<RankedRule, "winner" | "reason">

const IMPORTANT = /\s*!\s*important\s*$/i

function parse(rule: CascadeRule, index: number): Unranked {
  const inline = !!rule.inline
  return {
    selector: rule.selector,
    value: rule.value.replace(IMPORTANT, ""),
    important: IMPORTANT.test(rule.value),
    inline,
    specificity: inline ? [0, 0, 0] : specificityOf(rule.selector),
    order: index + 1,
  }
}

const compare = (x: Unranked, y: Unranked) =>
  Number(x.important) - Number(y.important) ||
  Number(x.inline) - Number(y.inline) ||
  compareSpecificity(x.specificity, y.specificity) ||
  x.order - y.order

function lossReason(loser: Unranked, win: Unranked): string {
  if (win.important && !loser.important) return "Víťaz má `!important`."
  if (win.inline && !loser.inline) return "Víťaz je inline štýl `style`."
  const diff = compareSpecificity(win.specificity, loser.specificity)
  if (diff > 0)
    return `Nižšia špecificita: ${specificityText(loser.specificity)} < ${specificityText(win.specificity)}.`
  return "Rovnaká sila, ale je v kóde skôr."
}

function winReason(win: Unranked, second: Unranked | undefined): string {
  if (!second) return "Jediná deklarácia tejto vlastnosti."
  if (win.important && !second.important) return "Má `!important`."
  if (win.inline && !second.inline) return "Inline štýl `style`."
  if (compareSpecificity(win.specificity, second.specificity) > 0)
    return `Najvyššia špecificita ${specificityText(win.specificity)}.`
  return "Rovnaká sila, rozhoduje neskoršie poradie v kóde."
}

/** Zoradí deklarácie od najsilnejšej a označí víťaza; `rules` sú v poradí kódu. */
export function cascade(rules: readonly CascadeRule[]): RankedRule[] {
  const sorted = rules.map(parse).sort((x, y) => compare(y, x))
  const [win, second] = sorted
  return sorted.map((r, i) => ({
    ...r,
    winner: i === 0,
    reason: i === 0 ? winReason(win, second) : lossReason(r, win),
  }))
}
