/** Šípky dedenia v strome prvkov: od rodiča k prvku, ktorý od neho prevzal hodnotu. */

/** Poloha riadku stromu: pravý okraj a stred, v px od ľavého horného rohu stromu. */
export type RowEnd = { right: number; middle: number }

/** Jedna šípka: čiara, hrot a koľká generácia dedenia to je (od 0). */
export type InheritArrow = { key: string; path: string; head: string; generation: number }

/** Vzdialenosť zvislých úsekov šípok od seba. */
export const LANE = 12

/** Čiara odchádza pod stredom riadku, aby nesplynula so šípkou, ktorá doň vchádza. */
const LEAVE = 6

/** Cesta rodiča prvku: `body > ul > li` → `body > ul`. */
export const parentPath = (path: string) => path.slice(0, path.lastIndexOf(" > "))

const depth = (path: string) => path.split(" > ").length

/** Rodičia, od ktorých sa dedí, od najhlbšieho: jeho šípky vedú najbližšie k stromu. */
export function sourcesOf(inherited: readonly string[]): string[] {
  return [...new Set(inherited.map(parentPath))].sort((a, b) => depth(b) - depth(a))
}

/**
 * Lomené čiary: vpravo od riadku rodiča, zvislo a späť k riadku prvku. Šípky od
 * jedného rodiča zdieľajú zvislý úsek. Prvok bez známej polohy sa vynechá.
 */
export function inheritArrows(
  inherited: readonly string[],
  rows: ReadonlyMap<string, RowEnd>,
  edge: number
): InheritArrow[] {
  const sources = sourcesOf(inherited)
  const top = Math.min(...sources.map(depth))
  return inherited.flatMap((path) => {
    const source = parentPath(path)
    const [from, to] = [rows.get(source), rows.get(path)]
    if (!from || !to) return []
    const x = edge + LANE * (sources.indexOf(source) + 1)
    const tip = to.right + 3
    const head = `M${tip} ${to.middle}l7 -3.5v7z`
    const generation = depth(source) - top
    return [{ key: path, head, generation, path: `M${from.right + 4} ${from.middle + LEAVE}H${x}V${to.middle}H${tip + 6}` }]
  })
}
