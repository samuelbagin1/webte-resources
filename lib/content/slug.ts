/** Poradie a slug z názvu `NN-slug`. */
export interface ParsedName {
  order: number
  slug: string
}

/**
 * Rozdelí názov `NN-slug` (aj s príponou `.mdx`) na poradie a slug.
 * Vráti `null`, ak názov nezodpovedá tvaru `NN-slug`.
 */
export function parseName(name: string): ParsedName | null {
  const match = /^(\d+)-([a-z0-9]+(?:-[a-z0-9]+)*?)(?:\.mdx)?$/.exec(name)
  if (!match) return null
  return { order: Number(match[1]), slug: match[2] }
}
