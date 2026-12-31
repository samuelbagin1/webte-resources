/** Väzba riadkov záložiek HTML a Tailwind na prvky v náhľade. */

import { scanElements } from "./html-match"
import { elementPaths } from "./tailwind-map"

const BODY = "body:nth-child("

/**
 * Cesta prvku v náhľade. Kód s celým dokumentom má navyše `html` a `body`,
 * iframe má vlastné, preto sa cesta počíta od `body`. Prvky v `head` nevidno.
 */
function previewPath(path: string): string | null {
  const at = path.indexOf(BODY)
  if (at >= 0) return `body${path.slice(path.indexOf(")", at) + 1)}`
  return path.startsWith("body > html:") ? null : path
}

/**
 * Pre každý riadok cesta najvnútornejšieho prvku, v ktorom sa riadok začína
 * (rovnaký tvar ako `cssPath` v iframe), alebo `null`.
 */
export function elementLinePaths(lines: readonly string[]): (string | null)[] {
  const elements = scanElements(lines.join("\n"))
  const paths = elementPaths(elements)
  let offset = 0
  return lines.map((line) => {
    const at = offset + line.length - line.trimStart().length
    offset += line.length + 1
    if (!line.trim()) return null
    const own = elements.findLast(
      (el) => at >= el.start && at < (el.closeEnd ?? el.end)
    )
    return own ? previewPath(paths.get(own)!) : null
  })
}
