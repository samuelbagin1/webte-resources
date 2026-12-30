import { describe, expect, it } from "vitest"

import { mriezka } from "@/content/02-css/10-grid.steps"
import { markedLines } from "@/lib/code/marked-lines"
import { copyTextAt } from "@/lib/code/line-marks"
import {
  autoFitExplain,
  fitColumns,
  fitCss,
  fitTailwind,
  MEDIA_CSS,
  MEDIA_DOC,
  MEDIA_TAILWIND,
  mediaExplain,
  mediaMark,
  neededFor,
} from "@/lib/css/grid-cards"
import { cssAt, cssScenario } from "@/lib/scenario/css"

describe("auto-fit", () => {
  it("počet stĺpcov sa láme presne tam, kde sa zmestí ďalší", () => {
    expect(neededFor(3, 150)).toBe(466)
    expect(fitColumns(465, 150)).toBe(2)
    expect(fitColumns(466, 150)).toBe(3)
    expect(fitColumns(240, 200)).toBe(1)
  })

  it("vysvetlenie skloňuje počet a povie, koľko treba na ďalší", () => {
    expect(autoFitExplain(240, 200, 240)).toContain("sa zmestí 1 stĺpec")
    expect(autoFitExplain(360, 150, 176)).toMatch(
      /sa zmestia 2 stĺpce.*466 px.*176 px/
    )
  })

  it("minimum je v oboch zápisoch", () => {
    expect(fitCss(180)).toContain("minmax(180px, 1fr)")
    expect(fitTailwind(180)).toContain(
      "grid-cols-[repeat(auto-fit,minmax(180px,1fr))]"
    )
  })
})

describe("@media", () => {
  const marked = (code: string, width: number) =>
    code.split("\n").filter((_, i) => markedLines(code, mediaMark(width))[i])

  it("označí celé bloky, ktoré pri šírke platia", () => {
    expect(marked(MEDIA_CSS, 599)).toEqual([])
    expect(marked(MEDIA_CSS, 600)).toHaveLength(5)
    expect(marked(MEDIA_CSS, 600).join()).not.toContain("900px")
    expect(marked(MEDIA_CSS, 900)).toHaveLength(10)
    expect(marked(MEDIA_TAILWIND, 900)).toHaveLength(2)
  })

  it("vysvetlenie zodpovedá šírke", () => {
    expect(mediaExplain(360)).toContain("žiadna podmienka neplatí")
    expect(mediaExplain(768)).toContain("dva stĺpce")
    expect(mediaExplain(1024)).toContain("tri stĺpce")
  })

  it("v okne beží presne zobrazené CSS", () => {
    expect(MEDIA_DOC).toContain(MEDIA_CSS)
  })
})

describe("mriežka", () => {
  it("oblasti sú v kóde pod sebou a grid-area nahradí grid-column", () => {
    const code = copyTextAt(mriezka.code.css, 4)
    expect(code).toContain(
      '  grid-template-areas:\n    "hlavicka  hlavicka hlavicka"\n    "navigacia obsah    panel"\n    "pata      pata     pata";'
    )
    expect(code).not.toContain("grid-column")
    expect(copyTextAt(mriezka.code.css, 3)).toContain("grid-column: 1 / 3;")
    expect(code).toBe(cssAt(mriezka, 4))
    const tailwind = copyTextAt(mriezka.code.tailwind, 4)
    expect(tailwind).toContain("[grid-area:hlavicka]")
    expect(tailwind).not.toContain("grid-column")
  })

  it("hodnota na viac riadkov funguje aj v @media", () => {
    const css = `@media (max-width: 599px) { p { grid-template-areas:\n"a"\n  "b"; } }`
    const scenario = cssScenario({
      html: "<p>x</p>",
      viewport: { width: 400 },
      steps: [{ id: "a", title: "a", explain: "a", css }],
    })
    expect(cssAt(scenario, 0)).toContain(
      '    grid-template-areas:\n      "a"\n      "b";'
    )
    expect(copyTextAt(scenario.code.css, 0)).toBe(cssAt(scenario, 0))
  })

  it("hodnota na viac riadkov sa v ďalšom kroku nedá zmeniť", () => {
    const step = (id: string, value: string) => ({
      id,
      title: id,
      explain: id,
      css: `p { grid-template-areas:${value}; }`,
    })
    expect(() =>
      cssScenario({
        html: "<p>x</p>",
        steps: [step("a", '\n"a"\n"b"'), step("b", ' "c"')],
      })
    ).toThrow(/na viacerých riadkoch/)
  })
})
