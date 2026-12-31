/** Poznámka k pravidlu: selektor presne ako v CSS a text komentára. */
export type RuleNote = { selector: string; text: string }

/**
 * Nad pravidlá s poznámkou vloží komentár a vráti čísla ich riadkov (od 1).
 * Pravidlá sú oddelené prázdnym riadkom.
 */
export function annotateRules(css: string, notes: readonly RuleNote[]): { code: string; marked: number[] } {
  const lines: string[] = []
  const marked: number[] = []
  for (const line of css.split("\n")) {
    const note = notes.find((n) => line.startsWith(`${n.selector} {`))
    if (note) {
      lines.push(`/* ${note.text} */`)
      marked.push(lines.length, lines.length + 1)
    }
    lines.push(line)
  }
  return { code: lines.join("\n"), marked }
}
