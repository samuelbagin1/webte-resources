/**
 * Mapovanie riadok → krok pre klik na riadok.
 *
 * Cieľom skoku je krok, v ktorom riadok pribudol. Neplatný údaj (záporný,
 * nekonečný, chýbajúci) znamená, že riadok nemá cieľ a nie je interaktívny.
 */

/** Krok, do ktorého treba skočiť po kliku na riadok, alebo `null`. */
export function lineToStep(
  introducedAt: readonly number[],
  lineIndex: number,
  stepCount?: number
): number | null {
  const step = introducedAt[lineIndex]
  if (step === undefined || !Number.isInteger(step) || step < 0) return null
  if (stepCount !== undefined && step >= stepCount) return null
  return step
}

/** Cieľové kroky všetkých riadkov (`null` pri riadkoch bez cieľa). */
export function lineTargets(
  introducedAt: readonly number[],
  stepCount?: number
): (number | null)[] {
  return introducedAt.map((_, i) => lineToStep(introducedAt, i, stepCount))
}
