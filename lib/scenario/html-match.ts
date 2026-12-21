/**
 * Hľadanie prvkov v zdrojovom HTML scenára podľa jednoduchého selektora.
 *
 * Podporené: značka, `#id`, `.trieda`, ich spojenie (`li.aktivna`) a
 * kombinátory ` ` (potomok) a `>` (priamy potomok). Pseudotriedy a atribúty
 * nie, lebo na Tailwind kód stačí vedieť, ktorý tag dostane triedy.
 */

/** Prvok z HTML: poloha otváracieho tagu a jeho predkovia. */
export interface HtmlElement {
  name: string
  id?: string
  classes: string[]
  /** Text atribútov bez `class` (vrátane úvodnej medzery), napr. ` id="x"`. */
  otherAttrs: string
  /** Poloha otváracieho tagu v HTML (`start` vrátane, `end` bez). */
  start: number
  end: number
  /** Predkovia od koreňa po rodiča. */
  ancestors: HtmlElement[]
  /** Koniec uzatváracieho tagu; bez neho (void prvok) chýba. */
  closeEnd?: number
}

const VOID = new Set(
  "area base br col embed hr img input link meta source track wbr".split(" ")
)
const TAG =
  /<!--[\s\S]*?-->|<(\/?)([a-zA-Z][\w-]*)((?:"[^"]*"|'[^']*'|[^>"'])*)>/g

function readAttrs(
  raw: string
): Pick<HtmlElement, "id" | "classes" | "otherAttrs"> {
  const cls = /\sclass\s*=\s*("([^"]*)"|'([^']*)')/i.exec(raw)
  const other = (cls ? raw.replace(cls[0], "") : raw)
    .replace(/\s+/g, " ")
    .trim()
  const id = /\sid\s*=\s*("([^"]*)"|'([^']*)')/i.exec(raw)
  return {
    id: id ? (id[2] ?? id[3]) : undefined,
    classes: cls ? (cls[2] ?? cls[3]).split(/\s+/).filter(Boolean) : [],
    otherAttrs: other ? ` ${other}` : "",
  }
}

/** Uzavrie posledný otvorený prvok s názvom `name` (aj s neuzavretými v ňom). */
function close(stack: HtmlElement[], name: string, end: number): void {
  const at = stack.map((e) => e.name).lastIndexOf(name)
  if (at < 0) return
  stack[at].closeEnd = end
  stack.length = at
}

/** Nájde všetky otváracie tagy v poradí dokumentu aj s predkami. */
export function scanElements(html: string): HtmlElement[] {
  const found: HtmlElement[] = []
  const stack: HtmlElement[] = []
  for (const m of html.matchAll(TAG)) {
    const [whole, closing, rawName = "", rawAttrs = ""] = m
    const name = rawName.toLowerCase()
    if (!rawName) continue
    if (closing) {
      close(stack, name, (m.index ?? 0) + whole.length)
      continue
    }
    const start = m.index ?? 0
    const el: HtmlElement = {
      name,
      ...readAttrs(` ${rawAttrs}`.replace(/\/\s*$/, "")),
      start,
      end: start + whole.length,
      ancestors: [...stack],
    }
    found.push(el)
    if (!VOID.has(name) && !/\/\s*$/.test(rawAttrs)) stack.push(el)
  }
  return found
}

const COMPOUND = /^(?:\*|[a-zA-Z][\w-]*)?(?:[#.][\w-]+)*$/

function parseSelector(selector: string): string[] | null {
  const parts = selector
    .replace(/\s*>\s*/g, " > ")
    .trim()
    .split(/\s+/)
  const ok = parts.every((p, i) =>
    p === ">"
      ? i > 0 && i < parts.length - 1 && parts[i - 1] !== ">"
      : COMPOUND.test(p)
  )
  return ok && parts.length > 0 && parts[0] !== "" ? parts : null
}

/** Je selektor v podporovanej podobe? */
export function isSupportedSelector(selector: string): boolean {
  return parseSelector(selector) !== null
}

function matchCompound(compound: string, el: HtmlElement): boolean {
  const tag = /^[a-zA-Z][\w-]*/.exec(compound)?.[0]
  if (tag && tag.toLowerCase() !== el.name) return false
  for (const [, kind, value] of compound.matchAll(/([#.])([\w-]+)/g)) {
    if (kind === "#" ? el.id !== value : !el.classes.includes(value))
      return false
  }
  return true
}

function matchFrom(
  parts: string[],
  i: number,
  chain: HtmlElement[],
  e: number
): boolean {
  if (e < 0 || !matchCompound(parts[i], chain[e])) return false
  if (i === 0) return true
  const child = parts[i - 1] === ">"
  const next = child ? i - 2 : i - 1
  if (child) return matchFrom(parts, next, chain, e - 1)
  for (let k = e - 1; k >= 0; k--)
    if (matchFrom(parts, next, chain, k)) return true
  return false
}

/** Zodpovedá prvok selektoru? Nepodporovaný selektor nezodpovedá nikdy. */
export function elementMatches(el: HtmlElement, selector: string): boolean {
  const parts = parseSelector(selector)
  if (!parts) return false
  return matchFrom(
    parts,
    parts.length - 1,
    [...el.ancestors, el],
    el.ancestors.length
  )
}
