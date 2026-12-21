/**
 * Výpočet špecificity selektora podľa Selectors Level 4: `[a, b, c]` =
 * (ID, triedy, atribúty a pseudotriedy, prvky a pseudoprvky). `:is`, `:not` a
 * `:has` preberajú najsilnejší argument, `:where` má nulu, `*` a kombinátory nič.
 */

import { topLevel } from "./nesting"
import { splitSelectorList } from "./selector"

/** Špecificita `[ID, triedy, prvky]`. */
export type Specificity = readonly [a: number, b: number, c: number]

const ZERO: Specificity = [0, 0, 0]
const LEGACY_ELEMENTS = new Set([
  "before",
  "after",
  "first-line",
  "first-letter",
])
const NAME = String.raw`(?:\\.|[\w-]|[^\x00-\x7f])+`

const add = (x: Specificity, y: Specificity): Specificity => [
  x[0] + y[0],
  x[1] + y[1],
  x[2] + y[2],
]

/** Porovná zľava: kladné, ak je `x` silnejšia. */
export function compareSpecificity(x: Specificity, y: Specificity): number {
  return x[0] - y[0] || x[1] - y[1] || x[2] - y[2]
}

/** Najsilnejší selektor zo zoznamu `a, b, c`. */
function strongest(list: string): Specificity {
  return splitSelectorList(list)
    .map(specificityOf)
    .reduce((m, s) => (compareSpecificity(s, m) > 0 ? s : m), ZERO)
}

/** Koniec zátvorky, ktorá začína na `from` (index za `)` alebo `]`). */
function closing(text: string, from: number): number {
  const end = topLevel(text.slice(from)).indexOf(true)
  return end < 0 ? text.length : from + end + 1
}

function pseudoClass(name: string, arg: string | null): Specificity {
  if (name === "where") return ZERO
  if (name === "is" || name === "not" || name === "has")
    return strongest(arg ?? "")
  if (LEGACY_ELEMENTS.has(name)) return [0, 0, 1]
  // `:nth-child(2n of .a)` pridáva aj argument za `of`.
  const of = /\sof\s+([\s\S]+)$/.exec(arg ?? "")?.[1]
  return of ? add([0, 1, 0], strongest(of)) : [0, 1, 0]
}

interface Token {
  value: Specificity
  end: number
}

const match = (re: string, text: string, at: number) => {
  const r = new RegExp(re, "y")
  r.lastIndex = at
  return r.exec(text)
}

/** Pseudotrieda alebo pseudoprvok od pozície `at` (znak `:`). */
function pseudo(text: string, at: number): Token {
  const m = match(`(::?)(${NAME})`, text, at)
  if (!m) return { value: ZERO, end: at + 1 }
  let end = at + m[0].length
  let arg: string | null = null
  if (text[end] === "(") {
    const close = closing(text, end)
    arg = text.slice(end + 1, close - 1)
    end = close
  }
  const name = m[2].toLowerCase()
  const value: Specificity = m[1] === "::" ? [0, 0, 1] : pseudoClass(name, arg)
  return { value, end }
}

function token(text: string, at: number): Token {
  const ch = text[at]
  if (ch === ":") return pseudo(text, at)
  if (ch === "[") return { value: [0, 1, 0], end: closing(text, at) }
  const m = match(`[#.]?${NAME}`, text, at)
  if (!m) return { value: ZERO, end: at + 1 }
  const value: Specificity =
    ch === "#" ? [1, 0, 0] : ch === "." ? [0, 1, 0] : [0, 0, 1]
  return { value, end: at + m[0].length }
}

/** Časť selektora a jej váha; kombinátory a medzery majú nulu. */
export interface SpecificityPart {
  text: string
  value: Specificity
}

/** Rozloží selektor na časti v poradí zápisu. */
export function specificityParts(selector: string): SpecificityPart[] {
  const parts: SpecificityPart[] = []
  for (let at = 0; at < selector.length;) {
    const next = token(selector, at)
    parts.push({ text: selector.slice(at, next.end), value: next.value })
    at = next.end
  }
  return parts
}

/** Špecificita jedného selektora (bez čiarok najvyššej úrovne). */
export function specificityOf(selector: string): Specificity {
  return specificityParts(selector).reduce((sum, p) => add(sum, p.value), ZERO)
}

/** Zápis `(0,1,0)`. */
export function specificityText([a, b, c]: Specificity): string {
  return `(${a},${b},${c})`
}
