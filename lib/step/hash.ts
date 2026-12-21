/** Hash v URL `#krok-<scena>-<n>`. Číslo `n` je v URL 1-based, index vnútri je 0-based. */

const PREFIX = "krok-"

/** Zostaví hash (s `#`) pre scénu a 0-based index kroku. */
export function formatStepHash(scene: string, index: number): string {
  return `#${PREFIX}${scene}-${Math.max(0, Math.trunc(index)) + 1}`
}

/**
 * Prečíta 0-based index kroku z hashu pre danú scénu. Vráti `null`, keď hash
 * patrí inej scéne, má zlý tvar alebo číslo mimo rozsahu `1..count`.
 */
export function parseStepHash(
  hash: string,
  scene: string,
  count: number
): number | null {
  const raw = hash.startsWith("#") ? hash.slice(1) : hash
  const head = `${PREFIX}${scene}-`
  if (!raw.startsWith(head)) return null
  const tail = raw.slice(head.length)
  if (!/^\d+$/.test(tail)) return null
  const n = Number(tail)
  if (n < 1 || n > count) return null
  return n - 1
}
