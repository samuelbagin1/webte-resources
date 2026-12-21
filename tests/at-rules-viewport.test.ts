import { describe, expect, it } from "vitest"

import { toChangeRows } from "@/lib/diff/style-diff"
import { editCode } from "@/lib/edit/code"
import { declaredValue, editedCss, NO_EDITS, toggle } from "@/lib/edit/edits"
import { editWatches } from "@/lib/edit/watch"
import { matchesCondition } from "@/lib/css/media"
import { contentAttrs, contentCss } from "@/lib/scenario/content"
import { cssScenario } from "@/lib/scenario/css"
import { ruleRanges } from "@/lib/scenario/css-lines"
import { parseCss } from "@/lib/scenario/css-parse"

const AT = "@media (max-width: 599px)"
const base = { title: "T", explain: "V." }
const scenario = () =>
  cssScenario({
    html: `<div class="a">1</div><div class="b" hidden>2</div>`,
    viewport: { width: 800 },
    steps: [
      { ...base, id: "a", css: ".a { width: 10px; }" },
      { ...base, id: "b", css: `${AT} { .a { width: 20px; } }`, width: 400 },
      { ...base, id: "c", css: `${AT} { .b { width: 30px; } }` },
    ],
  })

describe("@media v scenári", () => {
  it("parser zaradí pravidlo pod podmienku", () => {
    const rules = parseCss(`.x { a: 1; } ${AT} { .a { width: 2px; } }`, "t")
    expect(rules.map((r) => [r.at, r.selector])).toEqual([
      [undefined, ".x"],
      [AT, ".a"],
    ])
  })

  it("iné at-pravidlá a vnorené @media odmietne", () => {
    expect(() => parseCss("@keyframes x { from { a: 1 } }", "t")).toThrow(/nepodporované/)
    expect(() => parseCss(`${AT} { ${AT} { .a { a: 1 } } }`, "t")).toThrow(/nepodporované/)
  })

  it("kumulatívne CSS má jeden blok na podmienku", () => {
    expect(scenario().css[2]).toBe(
      `.a {\n  width: 10px;\n}\n\n${AT} {\n  .a {\n    width: 20px;\n  }\n\n  .b {\n    width: 30px;\n  }\n}`
    )
  })

  it("kód má riadky podmienky od kroku, ktorý ju zavádza", () => {
    const code = scenario().code.css
    const at = code.lines.indexOf(`${AT} {`)
    expect(code.introducedAt[at]).toBe(1)
    expect(ruleRanges(code.lines).map((r) => r.selector)).toEqual([".a", ".a", ".b"])
  })

  it("vypnutie deklarácie v @media nevypne rovnaký selektor mimo neho", () => {
    const css = scenario().css[1]
    const off = toggle(NO_EDITS, `${AT} >> .a`, "width")
    expect(editedCss(css, off)).toBe(".a {\n  width: 10px;\n}")
    expect(declaredValue(css, ".a", "width")).toBe("10px")
    expect(editWatches(css, off)).toEqual([{ selector: ".a", props: ["width"] }])
    const code = editCode(scenario().code.css, css, 1, off)
    expect(code.refs.filter((r) => r?.off).map((r) => r?.selector)).toEqual([`${AT} >> .a`])
  })

  it("upraviteľný kód bez úprav sa zhoduje s kódom scénara", () => {
    const { code, css } = scenario()
    expect(editCode(code.css, css[2], 2, NO_EDITS).code.lines).toEqual(code.css.lines)
  })

  it("vyhodnotí podmienku podľa šírky", () => {
    expect(matchesCondition("@media (max-width: 599px)", 599)).toBe(true)
    expect(matchesCondition("@media (max-width: 599px)", 600)).toBe(false)
    expect(matchesCondition("@media (min-width: 600px)", 600)).toBe(true)
    expect(matchesCondition("@media (width < 600px)", 600)).toBe(false)
    expect(matchesCondition("@media print", 600)).toBeNull()
  })
})

describe("šírka náhľadu", () => {
  it("krok si nesie šírku a @media vyžaduje viewport", () => {
    expect(scenario().steps[1].width).toBe(400)
    expect(() =>
      cssScenario({ html: "<p>x</p>", steps: [{ ...base, id: "a", css: `${AT} { p { color: red } }` }] })
    ).toThrow(/viewport/)
    expect(() =>
      cssScenario({ html: "<p>x</p>", steps: [{ ...base, id: "a", css: "p { color: red }", width: 3 }] })
    ).toThrow(/viewport/)
  })
})

describe("prepínače a počítadlá obsahu", () => {
  const s = cssScenario({
    html: `<ul><li>1</li><li>2</li><li>3</li></ul><p hidden>x</p>`,
    switches: [{ label: "Dlhý", attrs: { p: { hidden: null } }, css: "p { color: red; }" }],
    counters: [{ label: "Položky", selector: "li", initial: 2 }],
    steps: [{ ...base, id: "a", css: "ul { display: flex; }" }],
  })

  it("východiskový stav skryje prvky nad počet", () => {
    expect(contentAttrs(s, {})).toEqual({
      "body > ul:nth-child(1) > li:nth-child(1)": { hidden: null },
      "body > ul:nth-child(1) > li:nth-child(2)": { hidden: null },
      "body > ul:nth-child(1) > li:nth-child(3)": { hidden: "" },
      "body > p:nth-child(2)": { hidden: "" },
    })
    expect(contentCss(s, {})).toBe("")
  })

  it("zapnutý prepínač a počet zmenia atribúty a CSS", () => {
    const flags = { s0: 1, c0: 3 }
    expect(contentAttrs(s, flags)["body > p:nth-child(2)"]).toEqual({ hidden: null })
    expect(contentAttrs(s, flags)["body > ul:nth-child(1) > li:nth-child(3)"]).toEqual({ hidden: null })
    expect(contentCss(s, flags)).toBe("p { color: red; }")
  })
})

describe("štítok riadku zmeny", () => {
  const item = { selector: "h1, p, a", prop: "color", before: "red", after: "blue" }

  it("pri zozname selektorov ukáže iba zmenené časti", () => {
    const { rows } = toChangeRows([{ ...item, label: "p", of: 3 }])
    expect(rows[0].labels).toEqual(["p"])
  })

  it("pri jednom selektore a časti prvkov nesie celkový počet", () => {
    const { rows } = toChangeRows([
      { ...item, selector: ".karta", of: 2, at: 2 },
    ])
    expect(rows[0]).toMatchObject({ count: 1, of: 2, positions: [2] })
  })
})
