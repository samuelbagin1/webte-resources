/** Tvary šípok grafu dosiahnuteľnosti podľa vzájomnej polohy kariet. */

import type { Route } from "../memory-diagram/use-arrows"

/** Hĺbka oblúka pod kartami, keď šípka preskakuje stĺpec. */
const DIP = 16

/**
 * Susedný stĺpec: zboku. Spätný odkaz (cyklus): spodkom späť doľava. Odkaz cez
 * stĺpec: oblúk popod karty do spodnej hrany cieľa.
 */
export const reachRoute: Route = ({ source, owner, target }) => {
  const sy = source.y + source.height / 2
  if (target.x + target.width <= owner.x) {
    const y = owner.y + owner.height - 8
    const ty = target.y + target.height - 8
    const tx = target.x + target.width + 1
    const sx = owner.x
    return `M ${sx} ${y} C ${sx - 10} ${y}, ${tx + 10} ${ty}, ${tx} ${ty}`
  }
  const sx = source.x + source.width
  if (target.x - sx > target.width) {
    const tx = target.x + target.width / 2
    const low = target.y + target.height + DIP
    // Klesá ešte v medzere medzi stĺpcami, aby neprešla textom karty medzi nimi.
    const down = `M ${sx} ${sy} C ${sx + 14} ${sy}, ${sx + 4} ${low}, ${sx + 26} ${low}`
    return `${down} L ${tx - 14} ${low} Q ${tx} ${low}, ${tx} ${target.y + target.height + 1}`
  }
  const tx = target.x - 1
  const ty = target.y + Math.min(target.height - 8, 14)
  const bend = Math.max(8, (tx - sx) / 2)
  return `M ${sx} ${sy} C ${sx + bend} ${sy}, ${tx - bend} ${ty}, ${tx} ${ty}`
}
