import { describe, expect, it } from "vitest"

import { ruleRanges, selectorForLine } from "@/lib/scenario/css-lines"
import { tailwindClassMap } from "@/lib/scenario/tailwind-map"
import { parseInline } from "@/lib/text/inline-md"

describe("parseInline", () => {
  it("rozpozná tučné a kód, zvyšok je text", () => {
    expect(parseInline("a **b** `c` d")).toEqual([
      { kind: "text", text: "a " },
      { kind: "bold", text: "b" },
      { kind: "text", text: " " },
      { kind: "code", text: "c" },
      { kind: "text", text: " d" },
    ])
  })
  it("nepárové značky a HTML ostanú textom", () => {
    expect(parseInline("**a <b>x</b>")).toEqual([
      { kind: "text", text: "**a <b>x</b>" },
    ])
  })
})

const CSS = [
  ".karta {",
  "  width: 1px;",
  "}",
  "",
  "th, td {",
  "  color: red;",
  "}",
]

describe("css-lines", () => {
  it("nájde rozsahy pravidiel", () => {
    expect(ruleRanges(CSS)).toEqual([
      { selector: ".karta", start: 0, end: 2 },
      { selector: "th, td", start: 4, end: 6 },
    ])
  })
  it("selektor riadku: hlavička, deklarácia aj zátvorka; prázdny riadok nič", () => {
    expect(selectorForLine(CSS, 1)).toBe(".karta")
    expect(selectorForLine(CSS, 2)).toBe(".karta")
    expect(selectorForLine(CSS, 5)).toBe("th, td")
    expect(selectorForLine(CSS, 3)).toBeNull()
  })
})

describe("tailwindClassMap", () => {
  const html = `<div class="karta">A</div>\n<div class="karta">B</div><p>x</p>`
  it("zachová pôvodné triedy a adresuje prvky cestou", () => {
    const map = tailwindClassMap(html, { ".karta": "p-5" }, [".karta"])
    expect(map).toEqual({
      "body > div:nth-child(1)": "karta p-5",
      "body > div:nth-child(2)": "karta p-5",
    })
  })
  it("stav pred prvým krokom dá iba pôvodné triedy", () => {
    expect(tailwindClassMap(html, {}, [".karta"])).toEqual({
      "body > div:nth-child(1)": "karta",
      "body > div:nth-child(2)": "karta",
    })
  })
})
