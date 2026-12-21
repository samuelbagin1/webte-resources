/**
 * Väzba riadkov záložky CSS na selektory (obojsmerné prepojenie kód ↔ náhľad).
 *
 * Záložka CSS je bežný stylesheet po jednom pravidle `selektor {` … `}`,
 * takže selektor riadku je hlavička najbližšieho otvoreného bloku nad ním.
 */

/** Pravidlo v kóde: selektor a rozsah riadkov (0-based, vrátane oboch koncov). */
export interface RuleRange {
  selector: string
  start: number
  end: number
}

const HEADER = /^\s*([^\s@{][^{]*?)\s*\{\s*$/

/** Nájde všetky pravidlá v riadkoch CSS kódu (aj vnorené v `@media`). */
export function ruleRanges(lines: readonly string[]): RuleRange[] {
  const rules: RuleRange[] = []
  let open: { selector: string; start: number } | null = null
  lines.forEach((line, i) => {
    const header = HEADER.exec(line)
    if (!open && header) open = { selector: header[1], start: i }
    else if (open && line.trim() === "}") {
      rules.push({ ...open, end: i })
      open = null
    }
  })
  return rules
}

/** Selektor, ktorému riadok patrí (hlavička, deklarácia aj `}`); prázdny riadok nemá žiadny. */
export function selectorForLine(
  lines: readonly string[],
  lineIndex: number
): string | null {
  const rule = ruleRanges(lines).find(
    (r) => lineIndex >= r.start && lineIndex <= r.end
  )
  return rule?.selector ?? null
}
