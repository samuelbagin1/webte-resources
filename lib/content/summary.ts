/** Body sekcie „Zhrnutie“ zo zdroja lekcie. */

const HEADING = /^## Zhrnutie\s*$/m

/**
 * Vráti odrážky sekcie `## Zhrnutie` bez úvodného `- ` v poradí zdroja.
 * Sekcia končí prvým riadkom, ktorý nie je prázdny ani odrážka.
 */
export function parseSummary(source: string): string[] {
  const heading = HEADING.exec(source)
  if (!heading) return []
  const points: string[] = []
  for (const line of source.slice(heading.index + heading[0].length).split(/\r?\n/)) {
    if (line.startsWith("- ")) points.push(line.slice(2).trim())
    else if (line.trim()) break
  }
  return points
}
