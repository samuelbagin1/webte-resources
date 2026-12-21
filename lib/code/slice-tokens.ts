/** Výrez zvýrazneného riadku, aby sa doň dal vložiť ovládač namiesto čísla. */

import type { HighlightLine } from "@/lib/highlight"

/** Tokeny pokrývajúce znaky `from`–`to` (bez `to`). */
export function sliceTokens(
  tokens: HighlightLine,
  from: number,
  to: number
): HighlightLine {
  let at = 0
  return tokens.flatMap((token) => {
    const start = at
    at += token.content.length
    const content = token.content.slice(
      Math.max(0, from - start),
      Math.max(0, to - start)
    )
    return content ? [{ ...token, content }] : []
  })
}
