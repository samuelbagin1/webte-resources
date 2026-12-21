/**
 * Jeden model „stav kroku + úpravy používateľa“. Krok dáva kumulatívne CSS;
 * úpravy (posuvné čísla, ovládače, zaškrtávacie políčka) sú nad ním: prepísané
 * hodnoty a vypnuté pravidlá alebo deklarácie. Stav kroku sa nemení, takže
 * reset je zahodenie úprav. Úpravy platia pre jeden krok a jednu záložku.
 */

import { parseCss, type ParsedRule } from "@/lib/scenario/css-parse"

/** Úpravy používateľa. Kľúče vyrába `editKey`. */
export interface Edits {
  /** Prepísané hodnoty deklarácií. */
  values: Readonly<Record<string, string>>
  /** Vypnuté pravidlá (kľúč bez vlastnosti) a deklarácie. */
  off: readonly string[]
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
  edits.off.length > 0 || Object.keys(edits.values).length > 0

/** Hodnota deklarácie v CSS, alebo `undefined`. */
export function declaredValue(
  css: string,
  selector: string,
  prop: string
): string | undefined {
  return parseCss(css, "úpravy")
    .find((r) => r.selector === selector)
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
    selector: r.selector,
    declarations: r.declarations.map((d) => ({ ...d })),
  }))
  for (const [key, value] of Object.entries(edits.values)) {
    const { selector, prop } = parseKey(key)
    let rule = rules.find((r) => r.selector === selector)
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

/** CSS, ktoré sa naozaj pošle do náhľadu. Bez úprav vráti vstup. */
export function editedCss(css: string, edits: Edits): string {
  if (!hasEdits(edits)) return css
  return editedRules(css, edits)
    .flatMap(({ selector, declarations }) => {
      const lines = declarations
        .filter((d) => !isOff(edits, selector, d.prop))
        .map((d) => `  ${d.prop}: ${d.value};`)
      return lines.length ? [`${selector} {\n${lines.join("\n")}\n}`] : []
    })
    .join("\n\n")
}
