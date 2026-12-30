import { describe, expect, it } from "vitest"

import { floatCss, floatExplain, floatHtml, FLOATS } from "@/lib/css/float"

describe("kód karty float", () => {
  it("strana je v CSS aj v triede Tailwindu", () => {
    for (const side of FLOATS) {
      expect(floatCss({ side, clear: false })).toContain(`float: ${side};`)
      expect(floatHtml({ side, clear: false })).toContain(`float-${side} m-2`)
    }
  })

  it("clear pribudne iba po zapnutí", () => {
    expect(floatCss({ side: "left", clear: false })).not.toContain("clear")
    expect(floatCss({ side: "left", clear: true })).toContain(
      ".druhy {\n  clear: both;\n}"
    )
    expect(floatHtml({ side: "left", clear: true })).toContain(
      '<p class="clear-both">'
    )
  })

  it("každý stav má vlastné vysvetlenie", () => {
    const texts = FLOATS.flatMap((side) =>
      [false, true].map((clear) => floatExplain({ side, clear }))
    )
    // `clear` pošle odsek pod obrázok rovnako pri left aj right.
    expect(new Set(texts).size).toBe(5)
  })
})
