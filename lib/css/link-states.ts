/**
 * Pravidlá stavov odkazu majú rovnakú špecificitu (0,1,1), preto z nich vyhrá
 * to, ktoré je v kóde posledné a zároveň odkaz práve vyberá.
 */

/** Pseudotrieda odkazu. */
export type LinkState =
  | "link"
  | "visited"
  | "focus-visible"
  | "hover"
  | "active"

/** Odporúčané poradie (L-V-F-H-A). */
export const LVFHA: readonly LinkState[] = [
  "link",
  "visited",
  "focus-visible",
  "hover",
  "active",
]

/**
 * Víťazný stav pre poradie pravidiel `order` a zapnuté stavy `on`. Odkaz je
 * vždy buď `link` (nenavštívený), alebo `visited`.
 */
export function linkWinner(
  order: readonly LinkState[],
  on: ReadonlySet<LinkState>
): LinkState {
  const matches = (state: LinkState) =>
    state === "link" ? !on.has("visited") : on.has(state)
  return order.findLast(matches)!
}
