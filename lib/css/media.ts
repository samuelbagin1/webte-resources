/** Vyhodnotenie jednoduchej podmienky šírky z `@media` pre ukazovateľ pri náhľade. */

const CONDITIONS: [RegExp, (width: number, limit: number) => boolean][] = [
  [/\(\s*max-width:\s*([\d.]+)px\s*\)/, (w, x) => w <= x],
  [/\(\s*min-width:\s*([\d.]+)px\s*\)/, (w, x) => w >= x],
  [/\(\s*width\s*<\s*([\d.]+)px\s*\)/, (w, x) => w < x],
  [/\(\s*width\s*>=\s*([\d.]+)px\s*\)/, (w, x) => w >= x],
]

/** `true`/`false` pre podmienku šírky v px, `null` pre inú podmienku. */
export function matchesCondition(at: string, width: number): boolean | null {
  for (const [pattern, test] of CONDITIONS) {
    const found = pattern.exec(at)
    if (found) return test(width, Number(found[1]))
  }
  return null
}

/** Podmienky `@media` v CSS, každá raz, v poradí výskytu. */
export function mediaQueries(css: string): string[] {
  return [...new Set(css.match(/@media[^{]+?(?=\s*\{)/g) ?? [])]
}
