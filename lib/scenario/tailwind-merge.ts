/**
 * Spájanie Tailwind tried naprieč krokmi.
 *
 * Rozhodnutie: triedy sa pridávajú na koniec. Jediné pravidlo konfliktu je
 * úzke a bezpečné: trieda s číselnou, `px`/`full`/`auto` alebo `[…]` hodnotou
 * (`p-5`, `w-[200px]`, `my-4`, `md:p-8`) nahradí skoršiu triedu s TÝM ISTÝM
 * predpisom (prefix a variant) na jej pôvodnom mieste, takže `p-5` → `p-8` je
 * „zmena“, nie dva riadky. Farby a pomenované hodnoty (`bg-sky-100`,
 * `text-lg`, `border-zinc-500`) sa zámerne nespájajú: `border-2` a
 * `border-zinc-500` sú nezávislé a heuristika by sa tu mýlila. Autori preto
 * nemajú písať konfliktné pomenované triedy a o zvyšok sa postará test.
 */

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

const VALUE = String.raw`(?:-?\d+(?:\.\d+)?|px|full|auto|\[[^\]]+\])`
const NUMERIC = new RegExp(`^((?:[\\w-]+:)*-?[a-z]+(?:-[a-z]+)?)-${VALUE}$`)

/** Kľúč konfliktu, alebo `null` pri triede, ktorá sa nikdy nenahrádza. */
export function conflictKey(cls: string): string | null {
  return NUMERIC.exec(cls)?.[1] ?? null
}

/** Rozdelí reťazec tried podľa medzier. */
export function splitClasses(value: string): string[] {
  return value.split(/\s+/).filter(Boolean)
}

/** Zlúči zápisy v poradí krokov do jedného zoznamu tried s históriou. */
export function mergeClasses(entries: ClassEntry[]): MergedClass[] {
  const merged: MergedClass[] = []
  for (const { step, classes } of entries) {
    for (const cls of classes) {
      if (merged.some((m) => m.cls === cls)) continue
      const key = conflictKey(cls)
      const old = key && merged.find((m) => conflictKey(m.cls) === key)
      if (old) {
        old.cls = cls
        old.changedAt.push(step)
      } else merged.push({ cls, introducedAt: step, changedAt: [] })
    }
  }
  return merged
}

/** Triedy platné po kroku `step` (zápisy novšie než `step` sa ignorujú). */
export function classesUpTo(entries: ClassEntry[], step: number): string {
  return mergeClasses(entries.filter((e) => e.step <= step))
    .map((m) => m.cls)
    .join(" ")
}
