/**
 * Jeden model „stav kroku + úpravy používateľa“. Krok dáva kumulatívne CSS;
 * úpravy (posuvné čísla, ovládače, zaškrtávacie políčka) sú nad ním: prepísané
 * hodnoty a vypnuté pravidlá alebo deklarácie. Stav kroku sa nemení, takže
 * reset je zahodenie úprav. Úpravy platia pre jeden krok a jednu záložku.
 */

import { parseCss, ruleKey, type ParsedRule } from "@/lib/scenario/css-parse"

/** Úpravy používateľa. Kľúče vyrába `editKey`. */
export interface Edits {
  /** Prepísané hodnoty deklarácií. */
  values: Readonly<Record<string, string>>
  /** Vypnuté pravidlá (kľúč bez vlastnosti) a deklarácie. */
  off: readonly string[]
  /** Stav prepínačov a počítadiel obsahu (`s0`, `c0`). */
  flags?: Readonly<Record<string, number>>
}

/** Stav bez úprav. */
export const NO_EDITS: Edits = { values: {}, off: [] }

/** Kľúč deklarácie, resp. celého pravidla (bez `prop`). */
export const editKey = (selector: string, prop = "") => `${selector}\n${prop}`

/** Opak `editKey`. */
export function parseKey(key: string): { selector: string; prop: string } {
  const [selector, prop = ""] = key.split("\n")
  return { selector, prop }
}

/** Sú nejaké úpravy? */
export const hasEdits = (edits: Edits) =>
  edits.off.length > 0 ||
  Object.keys(edits.values).length > 0 ||
  Object.keys(edits.flags ?? {}).length > 0

/** Hodnota deklarácie v CSS, alebo `undefined`. */
export function declaredValue(
  css: string,
  selector: string,
  prop: string
): string | undefined {
  return parseCss(css, "úpravy")
    .find((r) => ruleKey(r) === selector)
    ?.declarations.findLast((d) => d.prop === prop)?.value
}

/** Prepíše hodnotu; hodnota rovná pôvodnej (z kroku) úpravu zruší. */
export function setValue(
  edits: Edits,
  selector: string,
  prop: string,
  value: string,
  original?: string
): Edits {
  const key = editKey(selector, prop)
  const values = { ...edits.values }
  if (value === original) delete values[key]
  else values[key] = value
  return { ...edits, values }
}

/** Nastaví prepínač alebo počítadlo; východisková hodnota úpravu zruší. */
export function setFlag(
  edits: Edits,
  key: string,
  value: number,
  original: number
): Edits {
  const flags = { ...edits.flags }
  if (value === original) delete flags[key]
  else flags[key] = value
  return { ...edits, flags }
}

/** Vypne alebo zapne pravidlo (bez `prop`) či deklaráciu. */
export function toggle(edits: Edits, selector: string, prop?: string): Edits {
  const key = editKey(selector, prop)
  const off = edits.off.includes(key)
    ? edits.off.filter((k) => k !== key)
    : [...edits.off, key]
  return { ...edits, off }
}

/** Pravidlá kroku s prepísanými a pridanými hodnotami (vypnuté ostávajú). */
export function editedRules(css: string, edits: Edits): ParsedRule[] {
  const rules = parseCss(css, "úpravy").map((r) => ({
    ...r,
    declarations: r.declarations.map((d) => ({ ...d })),
  }))
  for (const [key, value] of Object.entries(edits.values)) {
    const { selector, prop } = parseKey(key)
    let rule: ParsedRule | undefined = rules.find(
      (r) => ruleKey(r) === selector
    )
    if (!rule) rules.push((rule = { selector, declarations: [] }))
    const decl = rule.declarations.findLast((d) => d.prop === prop)
    if (decl) decl.value = value
    else rule.declarations.push({ prop, value })
  }
  return rules
}

/** Je deklarácia vypnutá (sama alebo s celým pravidlom)? */
export const isOff = (edits: Edits, selector: string, prop: string) =>
  edits.off.includes(editKey(selector)) ||
  edits.off.includes(editKey(selector, prop))

/** Text jedného pravidla bez vypnutých deklarácií, alebo `null`. */
function ruleText(rule: ParsedRule, edits: Edits): string | null {
  const lines = rule.declarations
    .filter((d) => !isOff(edits, ruleKey(rule), d.prop))
    .map((d) => `  ${d.prop}: ${d.value};`)
  if (lines.length === 0) return null
  const text = `${rule.selector} {\n${lines.join("\n")}\n}`
  return rule.at ? `${rule.at} {\n${text}\n}` : text
}

/** CSS, ktoré sa naozaj pošle do náhľadu. Bez úprav vráti vstup. */
export function editedCss(css: string, edits: Edits): string {
  if (edits.off.length === 0 && Object.keys(edits.values).length === 0)
    return css
  return editedRules(css, edits)
    .flatMap((rule) => ruleText(rule, edits) ?? [])
    .join("\n\n")
}
