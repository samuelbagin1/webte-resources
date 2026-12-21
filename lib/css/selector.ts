/**
 * Rozbor selektora na časti pre `SelectorLens`: zoznam (čiarky), zložené
 * selektory a kombinátory medzi nimi. Cesty prvkov majú tvar z iframe
 * (`body > ul:nth-child(1) > li:nth-child(2)`), vzťahy sa preto dajú určiť z textu.
 */

import { topLevel } from "./nesting"

/** Kombinátor pred zloženým selektorom; prvá časť ho nemá. */
export type Combinator = "" | " " | ">" | "+" | "~"

/** Jedna časť selektora, napr. `li.cena`, a kombinátor, ktorý ju viaže k predošlej. */
export interface SelectorPart {
  combinator: Combinator
  compound: string
}

/** Časť selektora a prvok, ktorý ju splnil. */
export interface MatchedPart extends SelectorPart {
  path: string
}

/** Rozdelí text na znakoch, pre ktoré `isBreak` platí mimo zátvoriek a úvodzoviek. */
function splitTop(text: string, isBreak: (ch: string) => boolean): string[] {
  const top = topLevel(text)
  const parts = [""]
  for (let i = 0; i < text.length; i++) {
    if (top[i] && isBreak(text[i])) parts.push("")
    else parts[parts.length - 1] += text[i]
  }
  return parts
}

/** Rozdelí zoznam selektorov podľa čiarok najvyššej úrovne. */
export function splitSelectorList(selector: string): string[] {
  return splitTop(selector, (ch) => ch === ",")
    .map((s) => s.trim())
    .filter(Boolean)
}

/** Oddelí kombinátory medzerami (`ul>li` → `ul > li`), mimo zátvoriek. */
function spaceCombinators(selector: string): string {
  const top = topLevel(selector)
  return Array.from({ length: selector.length }, (_, i) => {
    const ch = selector[i]
    return top[i] && ">+~".includes(ch) ? ` ${ch} ` : ch
  }).join("")
}

/** Rozdelí jeden selektor (bez čiarok) na zložené časti s kombinátormi. */
export function selectorParts(selector: string): SelectorPart[] {
  const tokens = splitTop(spaceCombinators(selector), (ch) => /\s/.test(ch))
  const parts: SelectorPart[] = []
  let combinator: Combinator = ""
  for (const token of tokens.filter(Boolean)) {
    if (token === ">" || token === "+" || token === "~") combinator = token
    else {
      parts.push({
        combinator: parts.length ? combinator || " " : "",
        compound: token,
      })
      combinator = ""
    }
  }
  return parts
}

/** Selektory predpôn: `ul > li a` dá `ul`, `ul > li`, `ul > li a`. */
export function selectorPrefixes(parts: readonly SelectorPart[]): string[] {
  let text = ""
  return parts.map((p) => {
    const glue = p.combinator === " " ? " " : ` ${p.combinator} `
    text += p.combinator ? glue + p.compound : p.compound
    return text
  })
}

const childIndex = (step: string) =>
  Number(/:nth-child\((\d+)\)$/.exec(step)?.[1] ?? 0)

/** Je `candidate` v danom vzťahu k prvku `path` (rodič, predok, súrodenec pred ním)? */
export function isRelated(
  candidate: string,
  path: string,
  combinator: Combinator
): boolean {
  const own = path.split(" > ")
  const other = candidate.split(" > ")
  const parent = own.slice(0, -1).join(" > ")
  if (combinator === ">") return candidate === parent
  if (combinator === " ") return path.startsWith(`${candidate} > `)
  if (other.slice(0, -1).join(" > ") !== parent) return false
  const gap = childIndex(own.at(-1)!) - childIndex(other.at(-1)!)
  return combinator === "+" ? gap === 1 : gap > 0
}

/**
 * Prečo prvok `path` selektor vyberie: ku každej časti nájde prvok, ktorý ju
 * splnil (sprava doľava, vždy najbližší). `prefixPaths[i]` sú zhody `i`-tej
 * predpony. Keď prvok nevyhovuje, vráti `null`.
 */
export function explainMatch(
  parts: readonly SelectorPart[],
  prefixPaths: readonly (readonly string[])[],
  path: string
): MatchedPart[] | null {
  const walk = (i: number, at: string): MatchedPart[] | null => {
    const here = { ...parts[i], path: at }
    if (i === 0) return [here]
    const near = prefixPaths[i - 1]
      .filter((c) => isRelated(c, at, parts[i].combinator))
      .reverse()
    for (const candidate of near) {
      const rest = walk(i - 1, candidate)
      if (rest) return [...rest, here]
    }
    return null
  }
  const last = parts.length - 1
  if (last < 0 || !prefixPaths[last]?.includes(path)) return null
  return walk(last, path)
}

/** Vzťah prvku predošlej časti k prvku nasledujúcej, slovom. */
export const COMBINATOR_LABELS: Record<Combinator, string> = {
  "": "",
  " ": "medzera: potomok (na ľubovoľnej úrovni)",
  ">": "> : priame dieťa",
  "+": "+ : hneď nasledujúci súrodenec",
  "~": "~ : ktorýkoľvek ďalší súrodenec",
}
