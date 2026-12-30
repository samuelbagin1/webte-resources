/** Zoznam štyroch položiek, spoločný pre karty lekcie Flexbox. */

export const NAMES = ["Logo", "Domov", "Kurzy", "Kontakt"] as const

/** HTML zoznamu; triedy dostanú iba položky, ktoré ich potrebujú. */
export function listHtml(list: string, item: (name: string) => string): string {
  const rows = NAMES.map((name) => {
    const cls = item(name)
    return `  <div${cls && ` class="${cls}"`}>${name}</div>`
  })
  return `<div class="${list}">\n${rows.join("\n")}\n</div>`
}
