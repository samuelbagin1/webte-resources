/** Namerané hodnoty behov ukážky zamrznutia; každý spôsob má jeden riadok tabuľky. */
import type { FreezeMode } from "./freeze-source"

/** Jeden beh; `end` chýba, kým výpočet trvá. */
export type FreezeRun = { mode: FreezeMode; start: number; end?: number }

/** Výsledok posledného behu jedného spôsobu; časy sú v ms. */
export type FreezeResult = {
  /** Kliky, ktoré vznikli počas výpočtu. */
  clicks: number
  /** Najdlhšie čakanie kliku na obsluhu. */
  wait: number
  /** Najdlhší čas bez novej snímky; chýba, kým beh neskončil. */
  frozen?: number
  duration?: number
}

export type FreezeResults = Partial<Record<FreezeMode, FreezeResult>>

export const NO_RESULT: FreezeResult = { clicks: 0, wait: 0 }

/** Klik patrí behu, ak vznikol počas výpočtu, aj keď sa vybavil až po ňom. */
export function addClick(results: FreezeResults, run: FreezeRun | null, at: number, handled: number): FreezeResults {
  if (!run || at < run.start || at > (run.end ?? Infinity)) return results
  const before = results[run.mode] ?? NO_RESULT
  return { ...results, [run.mode]: { ...before, clicks: before.clicks + 1, wait: Math.max(before.wait, handled - at) } }
}

/** Či rozostup snímok, ktorý skončil v čase `now`, zasahuje do výpočtu. */
export function overlapsRun(run: FreezeRun, now: number, gap: number): boolean {
  return now > run.start && now - gap < (run.end ?? Infinity)
}
