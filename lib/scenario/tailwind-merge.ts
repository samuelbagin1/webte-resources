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
  /** Triedy, ktoré na tomto mieste boli skôr: platia pred krokom `until`. */
  previous: { until: number; cls: string }[]
  /** Krok, v ktorom triedu nahradila iná na inom mieste. */
  removedAt?: number
}

/** Jeden zápis tried: krok a zoznam tried. */
export interface ClassEntry {
  step: number
  classes: string[]
}

const LEADING = /(^|:)leading-[^:]*$/
/** Veľkosť alebo farba textu bez zápisu `/riadkovanie`. */
const TEXT_WITHOUT_LEADING = /(^|:)text-[^:/]*$/

const GRID_AREA = /(^|:)\[grid-area:/
const GRID_LINES = /(^|:)\[grid-(column|row):/

/**
 * Nahradí trieda `newer` staršiu triedu `older`?
 *
 * `[grid-area:…]` nahradí `[grid-column:…]` aj `[grid-row:…]` ako v CSS; `twMerge`
 * vlastnosti v hranatých zátvorkách neporovnáva.
 *
 * Výnimka oproti `twMerge`: `text-lg` ani `text-[24px]` nerušia `leading-*`.
 * V Tailwinde 4 má `leading-*` prednosť pred riadkovaním veľkosti písma.
 */
export function overrides(newer: string, older: string): boolean {
  if (LEADING.test(older) && TEXT_WITHOUT_LEADING.test(newer)) return false
  if (GRID_AREA.test(newer) && GRID_LINES.test(older)) return true
  return twMerge(older, newer) === newer
}

/** Rozdelí reťazec tried podľa medzier. */
export function splitClasses(value: string): string[] {
  return value.split(/\s+/).filter(Boolean)
}

/**
 * Pridá triedu; nová zaberie miesto prvej nahradenej, ostatné nahradené si
 * miesto nechajú s `removedAt`, aby sa riadky kódu neposúvali.
 */
function addClass(merged: MergedClass[], cls: string, step: number): void {
  const live = merged.filter((m) => m.removedAt === undefined)
  if (live.some((m) => m.cls === cls)) return
  const old = live.filter((m) => overrides(cls, m.cls))
  if (old.length === 0) {
    merged.push({ cls, introducedAt: step, changedAt: [], previous: [] })
    return
  }
  const [first, ...rest] = old
  first.previous.push({ until: step, cls: first.cls })
  first.cls = cls
  first.changedAt.push(step)
  for (const m of rest) m.removedAt = step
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
    .filter((m) => m.removedAt === undefined)
    .map((m) => m.cls)
    .join(" ")
}
