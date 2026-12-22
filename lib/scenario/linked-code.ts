/** Dva zápisy toho istého postupu s prepojenými riadkami. */

import { ScenarioError } from "./errors"

/** Jeden zápis: názov a kód, ktorý sa dá spustiť. */
export interface LinkedSide {
  label: string
  code: string
}

/** Skupina riadkov (od 1), ktoré v oboch zápisoch robia to isté. */
export interface CodeLink {
  id: string
  label: string
  left: number[]
  right: number[]
  note: string
}

/** Porovnanie dvoch zápisov; oba musia dať rovnaké výpisy. */
export interface LinkedCodeData {
  kind: "linked-code"
  left: LinkedSide
  right: LinkedSide
  links: CodeLink[]
}

/** Skontroluje, že skupiny ukazujú na existujúce riadky a majú vysvetlenie. */
export function linkedCode(input: Omit<LinkedCodeData, "kind">): LinkedCodeData {
  const sizes = [input.left, input.right].map((side) => side.code.split("\n").length)
  for (const link of input.links) {
    const valid = [link.left, link.right].every(
      (lines, i) => lines.length && lines.every((n) => Number.isInteger(n) && n >= 1 && n <= sizes[i])
    )
    if (!valid || !link.note.trim() || !link.label.trim()) {
      throw new ScenarioError(`prepojenie „${link.id}“ potrebuje platné riadky, názov a poznámku.`)
    }
  }
  if (!input.links.length) throw new ScenarioError("porovnanie potrebuje aspoň jedno prepojenie.")
  return { kind: "linked-code", ...input }
}
