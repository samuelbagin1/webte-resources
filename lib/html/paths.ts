/** Relatívne a absolútne adresy medzi súbormi jedného webu (lekcia 1.3). */

/**
 * Relatívna cesta zo súboru `from` do súboru `to`; obe sú od koreňa webu
 * (`/kurz/uloha.html`).
 */
export function relativePath(from: string, to: string): string {
  const here = from.split("/").slice(1, -1)
  const there = to.split("/").slice(1)
  let same = 0
  while (
    same < here.length &&
    same < there.length - 1 &&
    here[same] === there[same]
  )
    same++
  const up = here.slice(same).map(() => "..")
  return [...up, ...there.slice(same)].join("/")
}
