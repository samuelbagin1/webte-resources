import { describe, expect, it } from "vitest"

import { inheritArrows, sourcesOf } from "@/lib/css/inherit-arrows"
import { cssScenario } from "@/lib/scenario/css"

const rows = new Map([
  ["body > main", { right: 100, middle: 10 }],
  ["body > main > ul", { right: 100, middle: 30 }],
  ["body > main > ul > li", { right: 100, middle: 50 }],
])

describe("šípky dedenia", () => {
  it("vedú od rodiča k prvku, hlbší rodič je bližšie k stromu", () => {
    const heirs = ["body > main > ul", "body > main > ul > li"]
    expect(sourcesOf(heirs)).toEqual(["body > main > ul", "body > main"])
    expect(inheritArrows(heirs, rows, 100).map((a) => a.path)).toEqual([
      "M104 16H124V30H109",
      "M104 36H112V50H109",
    ])
  })

  it("ďalšia generácia sa kreslí neskôr", () => {
    const heirs = ["body > main > ul > li", "body > main > ul"]
    expect(inheritArrows(heirs, rows, 100).map((a) => a.generation)).toEqual([1, 0])
  })

  it("prvok, ktorý v strome nie je, vynechá", () => {
    expect(inheritArrows(["body > main > p"], rows, 100)).toEqual([])
  })

  it("inherits bez stromu selektora zastaví build", () => {
    const step = { id: "a", title: "A", explain: "A.", css: "p { color: red; }", inherits: { selector: "p", prop: "color" } }
    expect(() => cssScenario({ html: "<p>A</p>", steps: [step] })).toThrow("inherits")
  })
})
