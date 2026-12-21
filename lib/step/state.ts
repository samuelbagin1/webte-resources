/** Čistá logika indexu kroku: orezanie, krajné kroky a posun autoplayu. Žiadny React. */

/** Predvolený interval autoplayu v milisekundách (rovnaký ako v `tabulka.html`). */
export const DEFAULT_AUTOPLAY_MS = 1200

/** Orezá index do rozsahu `0..count-1`. Pri `count <= 0` vráti 0, nečíselná hodnota je 0. */
export function clampIndex(index: number, count: number): number {
  if (!Number.isFinite(index) || count <= 0) return 0
  return Math.min(Math.max(Math.trunc(index), 0), count - 1)
}

/** Je index posledným krokom? */
export function isLast(index: number, count: number): boolean {
  return count <= 0 || index >= count - 1
}

/** Je index prvým krokom? */
export function isFirst(index: number): boolean {
  return index <= 0
}

/** Index po kroku vpred, na konci ostáva na poslednom kroku. */
export function nextIndex(index: number, count: number): number {
  return clampIndex(index + 1, count)
}

/** Index po kroku vzad, na začiatku ostáva na prvom kroku. */
export function prevIndex(index: number, count: number): number {
  return clampIndex(index - 1, count)
}

/** Výsledok jedného tiku autoplayu. */
export type AutoplayTick = { index: number; playing: boolean }

/**
 * Jeden tik autoplayu: posunie sa o krok a zastaví sa na poslednom kroku.
 * Ak je už na konci, nič neposúva a prehrávanie končí.
 */
export function autoplayTick(index: number, count: number): AutoplayTick {
  if (isLast(index, count))
    return { index: clampIndex(index, count), playing: false }
  const next = nextIndex(index, count)
  return { index: next, playing: !isLast(next, count) }
}

/**
 * Index, od ktorého sa začne prehrávať: na poslednom kroku sa prehráva odznova
 * (ako video), inak od aktuálneho.
 */
export function playStartIndex(index: number, count: number): number {
  return isLast(index, count) ? 0 : clampIndex(index, count)
}
