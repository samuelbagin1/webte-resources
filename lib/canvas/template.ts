/** Kód s číslami a voľbami, ktoré mení ovládač: `{{meno}}`. */

/** Hodnota v kóde, ktorú môže meniť používateľ. */
export type CanvasParam = { label: string } & (
  | { type: "number"; value: number; min: number; max: number; step?: number }
  | { type: "choice"; value: string; options: readonly string[] }
)

/** Aktuálne hodnoty podľa mena parametra. */
export type CanvasValues = Record<string, number | string>

const SLOT = /\{\{(\w+)\}\}/g

/** Mená parametrov v riadku. */
export const slotsOf = (line: string): string[] => [...line.matchAll(SLOT)].map((m) => m[1])

/** Dosadí hodnoty; chýbajúci parameter je chyba autora. */
export function fill(line: string, values: CanvasValues): string {
  return line.replace(SLOT, (_, name: string) => {
    if (!(name in values)) throw new Error(`chýba parameter „${name}“`)
    return String(values[name])
  })
}

/** Predvolené hodnoty parametrov. */
export function defaultsOf(params: Record<string, CanvasParam>): CanvasValues {
  return Object.fromEntries(Object.entries(params).map(([name, p]) => [name, p.value]))
}
