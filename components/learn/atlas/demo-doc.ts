/** CSS, ktoré v ukážke zvýrazní časť podľa selektora: tučne, farbou a rámom. */
export const markCss = (mark: string) =>
  `${mark} { font-weight: bold; color: #1d4ed8; background: #dbeafe; outline: 2px solid #1d4ed8; }`

/** Dokument ukážky atlasu: predvolené štýly prehliadača, prípadne zvýraznená časť; žiadne skripty. */
export function demoDoc(demo: string, mark?: string): string {
  const style = mark ? `<style>${markCss(mark)}</style>` : ""
  return `<!doctype html><html lang="sk"><head><meta charset="utf-8"><title>Ukážka</title>${style}</head><body>${demo}</body></html>`
}
