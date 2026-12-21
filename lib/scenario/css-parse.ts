/**
 * Jednoduchý parser CSS jedného kroku: iba ploché pravidlá
 * `selektor { vlastnosť: hodnota; … }`. At-pravidlá a vnorenie sa nepodporujú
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
}

function parseDeclaration(chunk: string, where: string): Declaration {
  const colon = chunk.indexOf(":")
  const prop = chunk.slice(0, colon).trim().toLowerCase()
  const value = chunk.slice(colon + 1).trim()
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

/**
 * Rozparsuje CSS jedného kroku. Komentáre sa zahodia. Vyhodí `ScenarioError`
 * pri at-pravidlách, vnorení, nezatvorenej zátvorke alebo neplatnej deklarácii.
 * @param where Text pre chybové hlásenie, napr. `krok „padding“`.
 */
export function parseCss(css: string, where: string): ParsedRule[] {
  const source = css.replace(/\/\*[\s\S]*?\*\//g, "")
  const at = /(?:^|[\s;}])(@[\w-]+)/.exec(source)
  if (at) {
    throw new ScenarioError(`${where}: nepodporované pravidlo „${at[1]}“.`)
  }
  const rules: ParsedRule[] = []
  const re = /([^{}]*)\{([^{}]*)\}/g
  let rest = source
  for (const m of source.matchAll(re)) {
    const selector = m[1].trim().replace(/\s+/g, " ")
    if (selector === "" || selector.startsWith("@")) {
      throw new ScenarioError(
        `${where}: nepodporované pravidlo „${selector || "(bez selektora)"}“.`
      )
    }
    const declarations = splitDeclarations(m[2]).map((c) =>
      parseDeclaration(c, where)
    )
    if (declarations.length > 0) rules.push({ selector, declarations })
    rest = rest.replace(m[0], "")
  }
  if (rest.trim() !== "") {
    throw new ScenarioError(
      `${where}: CSS obsahuje nezatvorenú alebo vnorenú zátvorku („${rest.trim().slice(0, 30)}“).`
    )
  }
  return rules
}
