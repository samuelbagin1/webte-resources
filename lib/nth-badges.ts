/**
 * Čísla nad prvkami pre `NthRuler` (PLAN §6.10): z ciest a obdĺžnikov, ktoré
 * vrátil iframe, vyrobí odznaky s poradím. Poradie sa počíta medzi
 * kandidátmi toho istého rodiča (predpoklad: súrodenci rovnakej značky,
 * ako riadky `tr` alebo bunky `td`), takže `nth-child` a `nth-of-type`
 * dávajú rovnaké čísla.
 */

import { matchesIndex, orderOf, type NthSelector } from "@/lib/nth"

/** Obdĺžnik prvku v px vzhľadom na viewport iframe. */
export interface BadgeRect {
  x: number
  y: number
  w: number
  h: number
}

/** Odznak s poradím nad jedným prvkom. */
export interface NthBadge {
  /** Cesta prvku (stabilný kľúč). */
  path: string
  /** Poradie podľa pseudotriedy (od konca pri `nth-last-*`). */
  order: number
  /** Prvok vyberie pseudotrieda. */
  matched: boolean
  rect: BadgeRect
}

/** Výsledok `buildBadges`: odznaky a počet súrodencov v najväčšej skupine. */
export interface NthBadges {
  badges: NthBadge[]
  count: number
}

const parentOf = (path: string) => path.slice(0, path.lastIndexOf(" > "))

/**
 * Poradia kandidátov (`paths` v poradí dokumentu, `rects` rovnako dlhé) podľa
 * rodiča; `matched` sú cesty, ktoré vybral celý selektor.
 */
export function buildBadges(
  spec: Pick<NthSelector, "fromEnd" | "formula">,
  paths: readonly string[],
  matched: ReadonlySet<string>,
  rects: readonly BadgeRect[]
): NthBadges {
  const groups = new Map<string, number[]>()
  paths.forEach((path, i) => {
    const key = parentOf(path)
    groups.set(key, [...(groups.get(key) ?? []), i])
  })
  const badges: NthBadge[] = []
  for (const members of groups.values()) {
    members.forEach((i, at) => {
      const order = orderOf(at + 1, members.length, spec.fromEnd)
      const rect = rects[i]
      if (!rect) return
      badges.push({
        path: paths[i],
        order,
        matched: matched.has(paths[i]) && matchesIndex(order, spec.formula),
        rect,
      })
    })
  }
  const count = Math.max(0, ...[...groups.values()].map((g) => g.length))
  return { badges, count }
}
