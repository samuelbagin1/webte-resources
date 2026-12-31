/**
 * Dáta atlasu tagov (lekcia 1.3). `tagAtlas` skontroluje zoznam už pri builde:
 * jedinečné značky a ukážku, v ktorej sa prvok naozaj nachádza.
 */

import { ScenarioError } from "./errors"
import { scanElements } from "./html-match"

/** Skupiny atlasu tagov v poradí zobrazenia. */
export const TAG_GROUPS = [
  "Štruktúra",
  "Text",
  "Zoznamy",
  "Odkazy a médiá",
  "Tabuľky",
  "Formuláre",
  "Sémantika",
] as const

/** Skupina atlasu tagov. */
export type TagGroup = (typeof TAG_GROUPS)[number]

/** Prázdne prvky podľa HTML Living Standard (nemajú uzatváraciu značku). */
export const VOID_ELEMENTS = [
  "area",
  "base",
  "br",
  "col",
  "embed",
  "hr",
  "img",
  "input",
  "link",
  "meta",
  "source",
  "track",
  "wbr",
] as const

/** Kategórie obsahu z HTML štandardu. */
export type Category =
  | "flow"
  | "phrasing"
  | "heading"
  | "sectioning"
  | "embedded"
  | "interactive"
  | "metadata"

/** Jeden tag atlasu. */
export interface TagInfo {
  name: string
  group: TagGroup
  /** Predvolená hodnota `display` v prehliadači. */
  display: string
  categories: Category[]
  /** Jedna veta o účele. */
  purpose: string
  /** HTML ukážka obsahujúca prvok; bez nej sa prvok na stránke nezobrazuje. */
  demo?: string
  /** Selektor časti ukážky, ktorá sa zvýrazní (napríklad bunky v celej tabuľke). */
  mark?: string
  /** Zápis v dokumente, ak ukážka chýba. */
  code?: string
  attributes?: { name: string; note: string }[]
  /** Kedy použiť a kedy nie. */
  use?: string
}

/** Zastaraný prvok a čím ho nahradiť. */
export interface ObsoleteTag {
  name: string
  instead: string
}

/** Je prvok prázdny (bez uzatváracej značky)? */
export const isVoid = (name: string) =>
  (VOID_ELEMENTS as readonly string[]).includes(name)

/** Adresa referencie prvku na MDN. */
export const mdnUrl = (name: string) =>
  `https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/${
    /^h[1-6]$/.test(name) ? "Heading_Elements" : name
  }`

/** Overí a vráti zoznam tagov. */
export function tagAtlas(tags: TagInfo[]): TagInfo[] {
  const seen = new Set<string>()
  for (const tag of tags) {
    if (seen.has(tag.name)) {
      throw new ScenarioError(`atlas: tag „${tag.name}“ je tam dvakrát.`)
    }
    seen.add(tag.name)
    if (!tag.purpose.trim() || !(tag.demo ?? tag.code)) {
      throw new ScenarioError(
        `atlas: „${tag.name}“ potrebuje purpose a demo alebo code.`
      )
    }
    if (tag.demo && !scanElements(tag.demo).some((e) => e.name === tag.name)) {
      throw new ScenarioError(`atlas: ukážka „${tag.name}“ prvok neobsahuje.`)
    }
  }
  return tags
}
