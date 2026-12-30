/** Slovný opis vzorca `an+b` a pseudotriedy pre „Vyskúšaj nth-child“. */

import type { NthFormula } from "@/lib/nth"
import type { PlaygroundKind } from "@/lib/nth-sample"

/** Najmenšie poradie (≥ 1), ktoré vzorec s kladným `a` dá. */
function firstOrder({ a, b }: NthFormula): number {
  return b >= 1 ? b : b + Math.ceil((1 - b) / a) * a
}

const NOTHING = "Nevyberie nič, poradia sa číslujú od 1."

/** Vzorec s `a > 0`: od istého poradia pravidelne ďalej. */
function growing(formula: NthFormula): string {
  const { a, b } = formula
  const first = firstOrder(formula)
  if (a === 1) return b <= 1 ? "Každé poradie." : `Od poradia ${b} ďalej.`
  if (a > 2) return `Každé ${a}. poradie, prvé je ${first}.`
  const parity = first % 2 ? "Nepárne" : "Párne"
  return first > 2 ? `${parity} poradia od ${first} ďalej.` : `${parity} poradia.`
}

/** Čo vzorec vyberie, jednou vetou. */
export function describeFormula(formula: NthFormula): string {
  const { a, b } = formula
  if (a > 0) return growing(formula)
  if (b < 1) return NOTHING
  if (a === 0 || b === 1) return `Iba poradie ${b}.`
  return a === -1 ? `Poradia od 1 do ${b}.` : `Od poradia ${b} nadol po ${-a}.`
}

/** Ako sa pri pseudotriede počíta poradie. */
export const KIND_TEXT: Record<PlaygroundKind, string> = {
  "nth-child":
    "Počítajú sa všetci súrodenci od začiatku, teda aj `h4`. Prvok sa vyberie, iba ak mu sedí poradie a zároveň je to `p`.",
  "nth-of-type":
    "Počítajú sa iba súrodenci rovnakej značky. Nadpisy `h4` preto poradie odsekov neposunú.",
  "nth-last-child":
    "Počítajú sa všetci súrodenci od konca, posledný má poradie 1. Aj tu musí sedieť poradie a zároveň značka `p`.",
}

/** Variant Tailwindu pre pseudotriedu. */
export const KIND_VARIANT: Record<PlaygroundKind, string> = {
  "nth-child": "nth",
  "nth-of-type": "nth-of-type",
  "nth-last-child": "nth-last",
}
