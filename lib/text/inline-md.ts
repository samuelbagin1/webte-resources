/**
 * Minimálny inline markdown pre vysvetlenia, predpovede a kvíz: iba `**tučné**` a
 * `` `kód` ``. Nič iné sa nevyhodnocuje (ani HTML), text sa vždy vypíše
 * ako text, takže sa z autorského reťazca nedá vložiť značka.
 */

/** Úsek textu: obyčajný, tučný alebo kód. */
export interface InlineToken {
  kind: "text" | "bold" | "code"
  text: string
}

const PATTERN = /\*\*([^*]+)\*\*|`([^`]+)`/g

/** Rozdelí reťazec na úseky; nepárové značky ostanú ako obyčajný text. */
export function parseInline(source: string): InlineToken[] {
  const tokens: InlineToken[] = []
  let last = 0
  for (const m of source.matchAll(PATTERN)) {
    const at = m.index ?? 0
    if (at > last) tokens.push({ kind: "text", text: source.slice(last, at) })
    tokens.push(
      m[1] !== undefined
        ? { kind: "bold", text: m[1] }
        : { kind: "code", text: m[2] }
    )
    last = at + m[0].length
  }
  if (last < source.length)
    tokens.push({ kind: "text", text: source.slice(last) })
  return tokens
}

/** Text bez značiek `**` a `` ` `` (napr. pre `aria-label`). */
export function plainText(source: string): string {
  return parseInline(source)
    .map((t) => t.text)
    .join("")
}
