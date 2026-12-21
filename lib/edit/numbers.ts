/** Čísla v hodnote deklarácie (`5px solid #333` má jedno) a ich zmena v rozsahu. */

/** Jedno číslo v hodnote. `start`–`end` je číslo aj s jednotkou. */
export interface NumberToken {
  start: number
  end: number
  value: number
  unit: string
}

// Číslo nesmie byť súčasťou slova, farby `#333` ani iného čísla.
const NUMBER =
  /(?<![\w#.])-?(?:\d+(?:\.\d+)?|\.\d+)(px|rem|em|%|vh|vw|ch|fr|deg|ms|s)?(?![\w.%])/g

/** Nájde čísla v hodnote, v poradí zápisu. */
export function numberTokens(value: string): NumberToken[] {
  return [...value.matchAll(NUMBER)].map((m) => ({
    start: m.index,
    end: m.index + m[0].length,
    value: parseFloat(m[0]),
    unit: m[1] ?? "",
  }))
}

/** Rozsah a krok zmeny čísla. */
export interface Range {
  min: number
  max: number
  step?: number
}

/** Posunie hodnotu o `delta` krokov a oreže ju do rozsahu. */
export function nudge(value: number, delta: number, range: Range): number {
  const step = range.step ?? 1
  const next = Math.min(range.max, Math.max(range.min, value + delta * step))
  return Math.round(next * 1000) / 1000
}

/** Nahradí `index`-té číslo v hodnote; jednotka ostáva. */
export function replaceNumber(
  value: string,
  index: number,
  next: number
): string {
  const token = numberTokens(value)[index]
  if (!token) return value
  // `0` bez jednotky by po zmene bola neplatná dĺžka, preto dostane px.
  const unit = token.unit || (token.value === 0 && next !== 0 ? "px" : "")
  return `${value.slice(0, token.start)}${next}${unit}${value.slice(token.end)}`
}
