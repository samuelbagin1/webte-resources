/**
 * Spájanie Tailwind tried naprieč krokmi.
 *
 * Triedy sa pridávajú na koniec. Novšia trieda nahradí staršiu, ak pri rovnakom
 * variante nastavuje tú istú skupinu CSS vlastností (`border-2` → `border-4`,
 * `px-4` → `p-2`). Triedy iných skupín ostanú vedľa seba (`border-4` a
 * `border-[#ccc]`: šírka a farba). Skupiny pozná `twMerge` z balíka `cn`,
 * ktorý už v klientskom balíku je kvôli `lib/utils`.
 */

import { twMerge } from "cn"

/** Trieda s krokom, v ktorom pribudla, a krokmi, v ktorých sa zmenila. */
export interface MergedClass {
  cls: string
  introducedAt: number
  changedAt: number[]
}

/** Jeden zápis tried: krok a zoznam tried. */
export interface ClassEntry {
  step: number
  classes: string[]
}

const LEADING = /(^|:)leading-[^:]*$/
/** Veľkosť alebo farba textu bez zápisu `/riadkovanie`. */
const TEXT_WITHOUT_LEADING = /(^|:)text-[^:/]*$/

/**
 * Nahradí trieda `newer` staršiu triedu `older`?
 *
 * Výnimka oproti `twMerge`: `text-lg` ani `text-[24px]` nerušia `leading-*`.
 * V Tailwinde 4 má `leading-*` prednosť pred riadkovaním veľkosti písma.
 */
export function overrides(newer: string, older: string): boolean {
  if (LEADING.test(older) && TEXT_WITHOUT_LEADING.test(newer)) return false
  return twMerge(older, newer) === newer
}

/** Rozdelí reťazec tried podľa medzier. */
export function splitClasses(value: string): string[] {
  return value.split(/\s+/).filter(Boolean)
}

/** Pridá triedu; nahradené triedy zmiznú a nová zaberie miesto prvej z nich. */
function addClass(merged: MergedClass[], cls: string, step: number): void {
  if (merged.some((m) => m.cls === cls)) return
  const old = merged.filter((m) => overrides(cls, m.cls))
  if (old.length === 0) {
    merged.push({ cls, introducedAt: step, changedAt: [] })
    return
  }
  const [first, ...rest] = old
  first.cls = cls
  first.changedAt.push(step)
  for (const m of rest) merged.splice(merged.indexOf(m), 1)
}

/** Zlúči zápisy v poradí krokov do jedného zoznamu tried s históriou. */
export function mergeClasses(entries: ClassEntry[]): MergedClass[] {
  const merged: MergedClass[] = []
  for (const { step, classes } of entries) {
    for (const cls of classes) addClass(merged, cls, step)
  }
  return merged
}

/** Triedy platné po kroku `step` (zápisy novšie než `step` sa ignorujú). */
export function classesUpTo(entries: ClassEntry[], step: number): string {
  return mergeClasses(entries.filter((e) => e.step <= step))
    .map((m) => m.cls)
    .join(" ")
}
