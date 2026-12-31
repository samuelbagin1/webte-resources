/**
 * Jednoduchý parser CSS jedného kroku: ploché pravidlá
 * `selektor { vlastnosť: hodnota; … }` a jedna úroveň podmieneného at-pravidla
 * okolo nich (`@media (…) { … }`). Iné at-pravidlá a vnorenie sa nepodporujú
 * (scenáre ukazujú základy; zložité veci patria do Playgroundu).
 */

import { ScenarioError } from "./errors"

/** Jedna deklarácia `vlastnosť: hodnota`. */
export interface Declaration {
  prop: string
  value: string
}

/** Jedno pravidlo: selektor a jeho deklarácie v poradí zápisu. */
export interface ParsedRule {
  selector: string
  declarations: Declaration[]
  /** Obaľujúce at-pravidlo aj s podmienkou, napr. `@media (max-width: 599px)`. */
  at?: string
}

/** Podporované podmienené at-pravidlá (ďalšie, napr. `@supports`, stačí pridať sem). */
const AT_RULES = ["@media"]

const AT_KEY = " >> "

/** Kľúč pravidla pre úpravy: selektor, pri pravidle v `@media` aj s ním. */
export const ruleKey = (rule: Pick<ParsedRule, "selector" | "at">) =>
  rule.at ? `${rule.at}${AT_KEY}${rule.selector}` : rule.selector

/** Selektor z kľúča pravidla (bez at-pravidla). */
export const plainSelector = (key: string) => key.split(AT_KEY).at(-1)!

/** Hodnota na viacerých riadkoch (`grid-template-areas`) si ich nechá, odsadenie bude jednotné. */
function parseValue(raw: string): string {
  const value = raw.trim().replace(/\s*\n\s*/g, "\n    ")
  return value && /^\s*\n/.test(raw) ? `\n    ${value}` : value
}

function parseDeclaration(chunk: string, where: string): Declaration {
  const colon = chunk.indexOf(":")
  const prop = chunk.slice(0, colon).trim().toLowerCase()
  const value = parseValue(chunk.slice(colon + 1))
  if (colon < 1 || !/^-{0,2}[a-z][a-z0-9-]*$/.test(prop) || value === "") {
    throw new ScenarioError(`${where}: neplatná deklarácia „${chunk.trim()}“.`)
  }
  return { prop, value }
}

/** Zmena hĺbky zátvoriek po znaku `ch`. */
function depthDelta(ch: string): number {
  return ch === "(" ? 1 : ch === ")" ? -1 : 0
}

/** Rozdelí telo pravidla podľa `;` mimo zátvoriek a úvodzoviek (`url(a;b)`). */
function splitDeclarations(body: string): string[] {
  const parts: string[] = []
  let depth = 0
  let quote = ""
  let current = ""
  for (const ch of body) {
    if (quote) quote = ch === quote ? "" : quote
    else if (ch === '"' || ch === "'") quote = ch
    else depth += depthDelta(ch)
    const split = ch === ";" && depth === 0 && !quote
    if (split) parts.push(current)
    current = split ? "" : current + ch
  }
  parts.push(current)
  return parts.filter((p) => p.trim() !== "")
}

/** Ploché pravidlá bez at-pravidiel. */
function parseFlat(source: string, where: string, at?: string): ParsedRule[] {
  const nested = /(?:^|[\s;}])(@[\w-]+)/.exec(source)
  if (nested) {
    throw new ScenarioError(`${where}: nepodporované pravidlo „${nested[1]}“.`)
  }
  const rules: ParsedRule[] = []
  const re = /([^{}]*)\{([^{}]*)\}/g
  let rest = source
  for (const m of source.matchAll(re)) {
    const selector = m[1].trim().replace(/\s+/g, " ")
    if (selector === "") {
      throw new ScenarioError(
        `${where}: nepodporované pravidlo „(bez selektora)“.`
      )
    }
    const declarations = splitDeclarations(m[2]).map((c) =>
      parseDeclaration(c, where)
    )
    if (declarations.length > 0)
      rules.push(at ? { selector, declarations, at } : { selector, declarations })
    rest = rest.replace(m[0], "")
  }
  if (rest.trim() !== "") {
    throw new ScenarioError(
      `${where}: CSS obsahuje nezatvorenú alebo vnorenú zátvorku („${rest.trim().slice(0, 30)}“).`
    )
  }
  return rules
}

/** Koniec bloku, ktorého `{` je na pozícii `open` (index za `}`), alebo −1. */
function blockEnd(source: string, open: number): number {
  let depth = 0
  for (let i = open; i < source.length; i++) {
    if (source[i] === "{") depth++
    else if (source[i] === "}" && --depth === 0) return i + 1
  }
  return -1
}

/** `@media (…)` s jednotnými medzerami; iné at-pravidlo je chyba. */
function atPrelude(text: string, where: string): string {
  const prelude = text.trim().replace(/\s+/g, " ")
  const name = prelude.split(/[\s(]/)[0]
  if (!AT_RULES.includes(name) || !prelude.includes("(")) {
    throw new ScenarioError(`${where}: nepodporované pravidlo „${name}“.`)
  }
  return prelude
}

/**
 * Rozparsuje CSS jedného kroku. Komentáre sa zahodia. Vyhodí `ScenarioError`
 * pri nepodporovanom at-pravidle, vnorení, nezatvorenej zátvorke alebo
 * neplatnej deklarácii.
 * @param where Text pre chybové hlásenie, napr. `krok „padding“`.
 */
export function parseCss(css: string, where: string): ParsedRule[] {
  let rest = css.replace(/\/\*[\s\S]*?\*\//g, "")
  const rules: ParsedRule[] = []
  for (;;) {
    const found = /(^|[\s;}])@/.exec(rest)
    if (!found) return [...rules, ...parseFlat(rest, where)]
    const from = found.index + found[1].length
    const open = rest.indexOf("{", from)
    const end = open < 0 ? -1 : blockEnd(rest, open)
    const at = atPrelude(rest.slice(from, open < 0 ? undefined : open), where)
    if (end < 0) {
      throw new ScenarioError(`${where}: nezatvorená zátvorka v „${at}“.`)
    }
    rules.push(
      ...parseFlat(rest.slice(0, from), where),
      ...parseFlat(rest.slice(open + 1, end - 1), where, at)
    )
    rest = rest.slice(end)
  }
}
