import { describe, expect, it } from "vitest"

import { computeLineMarks } from "@/lib/code/line-marks"
import {
  classesAt,
  cssAt,
  cssScenario,
  ScenarioError,
  targetAt,
  watchAt,
  type CssStep,
} from "@/lib/scenario/css"

import { boxModel } from "./fixtures/scenarios/box-model.steps"

const base = { explain: "Vysvetlenie.", title: "T" }
const HTML = `<div class="karta">Obsah</div>`

const karta: CssStep[] = [
  {
    ...base,
    id: "sirka",
    css: ".karta { width: 200px; }",
    tw: { ".karta": "w-[200px]" },
  },
  {
    ...base,
    id: "padding",
    css: ".karta { padding: 20px; }",
    tw: { ".karta": "p-5" },
  },
  {
    ...base,
    id: "okraj",
    css: ".karta { border: 2px solid #6b7980; }",
    tw: { ".karta": "border-2 border-zinc-500" },
  },
  {
    ...base,
    id: "margin",
    css: ".karta { margin: 16px; }",
    tw: { ".karta": "m-4" },
  },
  {
    ...base,
    id: "padding-viac",
    css: ".karta { padding: 30px; }",
    tw: { ".karta": "p-8" },
  },
]

describe("cssScenario: kumulatívne hodnoty", () => {
  const s = cssScenario({ html: HTML, steps: karta })

  it("cssAt zlučuje deklarácie jedného selektora do jedného bloku", () => {
    expect(cssAt(s, 0)).toBe(".karta {\n  width: 200px;\n}")
    expect(cssAt(s, 1)).toBe(".karta {\n  width: 200px;\n  padding: 20px;\n}")
    expect(cssAt(s, 4)).toBe(
      ".karta {\n  width: 200px;\n  padding: 30px;\n  border: 2px solid #6b7980;\n  margin: 16px;\n}"
    )
  })

  it("classesAt pridáva a nahrádza číselné varianty na mieste", () => {
    expect(classesAt(s, 0)).toEqual({ ".karta": "w-[200px]" })
    expect(classesAt(s, 3)[".karta"]).toBe(
      "w-[200px] p-5 border-2 border-zinc-500 m-4"
    )
    expect(classesAt(s, 4)[".karta"]).toBe(
      "w-[200px] p-8 border-2 border-zinc-500 m-4"
    )
  })

  it("border-2 a border-zinc-500 sa navzájom nenahrádzajú", () => {
    expect(classesAt(s, 2)[".karta"]).toContain("border-2 border-zinc-500")
  })

  it("target a watch: vlastný, odvodený, predvolený", () => {
    const t = cssScenario({
      html: HTML,
      watch: { selector: ".karta", props: ["width"] },
      steps: [
        { ...karta[0], target: ".karta" },
        { ...karta[1], watch: { selector: ".karta", props: ["padding"] } },
        {
          ...karta[2],
          css: ".karta { color: red; } p { margin: 0; }",
          tw: undefined,
        },
      ],
    })
    expect(targetAt(t, 0)).toBe(".karta")
    expect(targetAt(t, 2)).toBe(".karta, p")
    expect(watchAt(t, 0)?.props).toEqual(["width"])
    expect(watchAt(t, 1)?.props).toEqual(["padding"])
  })

  it("mimo rozsahu sa krok ohraničí", () => {
    expect(cssAt(s, 99)).toBe(cssAt(s, 4))
    expect(cssAt(s, -1)).toBe(cssAt(s, 0))
  })

  it("steps nesú metadáta a scenár je zmrazený", () => {
    expect(s.steps.map((x) => x.id)).toEqual(karta.map((x) => x.id))
    expect(Object.isFrozen(s)).toBe(true)
    expect(Object.isFrozen(s.code.css.lines)).toBe(true)
    expect(JSON.parse(JSON.stringify(s)).css).toEqual(s.css)
  })
})

describe("cssScenario: kód pre CodePanel", () => {
  const { code } = cssScenario({ html: HTML, steps: karta })

  it("css: finálne riadky, introducedAt a changedAt", () => {
    expect(code.css.lines).toEqual([
      ".karta {",
      "  width: 200px;",
      "  padding: 30px;",
      "  border: 2px solid #6b7980;",
      "  margin: 16px;",
      "}",
    ])
    expect(code.css.introducedAt).toEqual([0, 0, 1, 2, 3, 0])
    expect(code.css.changedAt).toEqual([[], [], [4], [], [], []])
  })

  it("značky riadkov: padding je v kroku 4 zmenený", () => {
    const marks = computeLineMarks(code.css, 4).map((m) => m.mark)
    expect(marks[2]).toBe("changed")
    expect(computeLineMarks(code.css, 0).map((m) => m.mark)[2]).toBe("dim")
  })

  it("tailwind: jedna trieda na riadok, zmena p-5 → p-8", () => {
    expect(code.tailwind.lines).toEqual([
      '<div class="',
      "  karta",
      "  w-[200px]",
      "  p-8",
      "  border-2",
      "  border-zinc-500",
      "  m-4",
      '">Obsah</div>',
    ])
    expect(code.tailwind.introducedAt).toEqual([0, 0, 0, 1, 2, 2, 3, 0])
    expect(code.tailwind.changedAt?.[3]).toEqual([4])
  })

  it("html: zdroj tak, ako je", () => {
    expect(code.html.lines).toEqual([HTML])
  })

  it("viac prvkov, vnorenie a statická trieda", () => {
    const s = cssScenario({
      html: `<ul id="menu">\n  <li class="x">A</li>\n  <li>B</li>\n</ul>`,
      steps: [
        {
          ...base,
          id: "a",
          css: "li { margin: 0; }",
          tw: { "ul > li": "m-0" },
        },
      ],
    })
    expect(s.code.tailwind.lines).toEqual([
      '<ul id="menu">',
      '  <li class="',
      "    x",
      "    m-0",
      '  ">A</li>',
      '  <li class="',
      "    m-0",
      '  ">B</li>',
      "</ul>",
    ])
  })

  it("focus z kroku sa prenesie do focusAt", () => {
    const s = cssScenario({
      html: HTML,
      steps: [{ ...karta[0], focus: { css: [1, 1] } }, karta[1]],
    })
    expect(s.code.css.focusAt).toEqual([[1], []])
  })

  it("prepis tej istej hodnoty nie je zmena", () => {
    const s = cssScenario({
      html: HTML,
      steps: [
        { ...base, id: "a", css: ".k { width: 1px; }" },
        { ...base, id: "b", css: ".k { width: 1px; }" },
      ],
    })
    expect(s.code.css.changedAt?.[1]).toEqual([])
  })
})

describe("cssScenario: validácia", () => {
  const make =
    (steps: CssStep[], html = HTML) =>
    () =>
      cssScenario({ html, steps })

  it("duplicitné id", () => {
    expect(make([karta[0], { ...karta[1], id: "sirka" }])).toThrow(
      /duplicitné id „sirka“/
    )
  })
  it("neplatné id", () => {
    expect(make([{ ...karta[0], id: "Zlé id" }])).toThrow(ScenarioError)
    expect(make([{ ...karta[0], id: "Zlé id" }])).toThrow(/neplatné id/)
  })
  it("prázdne css, komentár bez deklarácií", () => {
    expect(make([{ ...karta[0], css: "  " }])).toThrow(/css je prázdne/)
    expect(make([{ ...karta[0], css: "/* nič */" }])).toThrow(
      /žiadnu deklaráciu|nepodporované|prázdne/
    )
  })
  it("neplatné CSS", () => {
    expect(make([{ ...karta[0], css: ".a { width }" }])).toThrow(
      /neplatná deklarácia/
    )
    expect(make([{ ...karta[0], css: ".a { width: 1px;" }])).toThrow(/zátvork/)
    expect(
      make([{ ...karta[0], css: "@media x { .a { width: 1px } }" }])
    ).toThrow(/nepodporované/)
  })
  it("chýbajúce explain, prázdny html a kroky", () => {
    expect(make([{ ...karta[0], explain: "" }])).toThrow(/explain/)
    expect(make([karta[0]], " ")).toThrow(/html/)
    expect(make([])).toThrow(/žiadne kroky/)
  })
  it("predict a tw selektor", () => {
    const predict = { question: "?", options: ["a", "b"], answer: 2 }
    expect(make([{ ...karta[0], predict }])).toThrow(/predict\.answer/)
    expect(make([{ ...karta[0], tw: { ".nie": "p-1" } }])).toThrow(/nenašiel/)
    expect(make([{ ...karta[0], tw: { "a:hover": "p-1" } }])).toThrow(
      /nepodporovaný/
    )
  })
})

describe("fixture box-model (PLAN §14.1)", () => {
  it("zostaví sa a má očakávaný tvar", () => {
    expect(boxModel.steps.map((s) => s.id)).toEqual([
      "obsah",
      "padding",
      "kolaps",
    ])
    expect(cssAt(boxModel, 2)).toContain("margin: 16px 0;")
    expect(classesAt(boxModel, 2)[".karta"]).toBe(
      "w-[200px] bg-sky-100 p-5 my-4"
    )
    expect(
      boxModel.code.tailwind.lines.filter((l) => l.includes('class="'))
    ).toHaveLength(2)
    expect(boxModel.overlay).toBe("box-model")
  })
})
