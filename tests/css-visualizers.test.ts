import { describe, expect, it } from "vitest"

import {
  compareSizing,
  layerRects,
  totalSize,
  verticalGaps,
} from "@/lib/css/box-model"
import { cascade } from "@/lib/css/cascade"
import { domTree, findNode, nodeLabel } from "@/lib/css/dom-tree"
import {
  competingRules,
  declarationsOf,
  inlineValue,
} from "@/lib/css/scenario-rules"
import {
  explainMatch,
  selectorParts,
  selectorPrefixes,
  splitSelectorList,
} from "@/lib/css/selector"
import { specificityOf } from "@/lib/css/specificity"
import { cssScenario } from "@/lib/scenario/css"

import {
  borderBox,
  contentBox,
  secondBox,
} from "./fixtures/visualizers/box-model"

describe("špecificita", () => {
  it.each([
    ["*", [0, 0, 0]],
    ["li", [0, 0, 1]],
    ["ul li", [0, 0, 2]],
    ["ul > li + li ~ a", [0, 0, 4]],
    [".title", [0, 1, 0]],
    ["#header", [1, 0, 0]],
    ["h1#header.title", [1, 1, 1]],
    ['a[href^="https://x.sk/#a.b"]', [0, 1, 1]],
    ["[data-x]", [0, 1, 0]],
    ["a:hover", [0, 1, 1]],
    ["li:nth-child(2n+1)", [0, 1, 1]],
    ["li:nth-child(odd of .a, #b)", [1, 1, 1]],
    ["p::before", [0, 0, 2]],
    ["p:first-line", [0, 0, 2]],
    [":is(#a, .b) p", [1, 0, 1]],
    [":not(.a.b, p)", [0, 2, 0]],
    [":where(#a .b) p", [0, 0, 1]],
    ["section:has(> #a)", [1, 0, 1]],
    [":is(:where(#a), .b)", [0, 1, 0]],
    [".a\\.b", [0, 1, 0]],
  ])("%s", (selector, expected) => {
    expect(specificityOf(selector)).toEqual(expected)
  })
})

describe("kaskáda", () => {
  const winner = (rules: Parameters<typeof cascade>[0]) =>
    cascade(rules)[0].value

  it("špecificita pred poradím, pri zhode neskoršie", () => {
    expect(
      winner([
        { selector: "#a", value: "blue" },
        { selector: ".a.b.c", value: "red" },
      ])
    ).toBe("blue")
    const tie = cascade([
      { selector: ".a", value: "red" },
      { selector: ".b", value: "teal" },
    ])
    expect(tie[0]).toMatchObject({ value: "teal", winner: true, order: 2 })
    expect(tie[0].reason).toMatch(/poradie/)
    expect(tie[1].reason).toMatch(/skôr/)
  })

  it("inline prebije ID, !important prebije inline", () => {
    const inline = { selector: "style", value: "green", inline: true }
    expect(winner([inline, { selector: "#a", value: "blue" }])).toBe("green")
    const [first, second] = cascade([
      { selector: "p", value: "purple !important" },
      inline,
    ])
    expect(first).toMatchObject({ value: "purple", important: true })
    expect(second.reason).toMatch(/important/)
  })
})

describe("deklarácie zo scenára", () => {
  it("vyberie pravidlá vlastnosti, zo zoznamu najsilnejšiu zhodu", () => {
    const declared = declarationsOf(
      "h1, #a { color: black; margin: 0 } p { margin: 0 }",
      "color"
    )
    expect(declared).toHaveLength(1)
    expect(competingRules(declared, new Set(["h1", "#a"]), "green")).toEqual([
      { selector: "#a", value: "black" },
      { selector: "style", value: "green", inline: true },
    ])
    expect(competingRules(declared, new Set(), null)).toEqual([])
  })
  it("číta atribút style", () => {
    expect(inlineValue('id="a" style="color: green; top: 0"', "color")).toBe(
      "green"
    )
    expect(inlineValue('data-style="x"', "color")).toBeNull()
  })
})

describe("selektor", () => {
  it("rozdelí zoznam a kombinátory mimo zátvoriek", () => {
    expect(splitSelectorList(":is(a, b) p, .x")).toEqual([":is(a, b) p", ".x"])
    const parts = selectorParts('ul>li:not(a > b)  a[title="x y"]')
    expect(parts.map((p) => [p.combinator, p.compound])).toEqual([
      ["", "ul"],
      [">", "li:not(a > b)"],
      [" ", 'a[title="x y"]'],
    ])
    expect(selectorPrefixes(parts)[1]).toBe("ul > li:not(a > b)")
  })

  const ul = "body > ul:nth-child(1)"
  const why = (selector: string, prefixes: string[][], path: string) =>
    explainMatch(selectorParts(selector), prefixes, path)?.map((p) => p.path)

  it("priradí každej časti prvok", () => {
    const h = "body > h2:nth-child(1)"
    const p2 = "body > p:nth-child(2)"
    const p3 = "body > p:nth-child(3)"
    expect(why("h2 + p", [[h], [p2]], p2)).toEqual([h, p2])
    expect(why("h2 + p", [[h], [p2]], p3)).toBeUndefined()
    expect(why("h2 ~ p", [[h], [p2, p3]], p3)).toEqual([h, p3])
    const li = `${ul} > li:nth-child(1)`
    const deep = `${li} > ul:nth-child(1) > li:nth-child(1)`
    expect(
      why(
        "ul li",
        [
          [ul, `${li} > ul:nth-child(1)`],
          [li, deep],
        ],
        deep
      )
    ).toEqual([`${li} > ul:nth-child(1)`, deep])
    expect(why("ul > li", [[ul], [li]], li)).toEqual([ul, li])
  })
})

describe("strom z HTML", () => {
  it("cesty sedia s iframe", () => {
    const tree = domTree(
      `<h2>Nadpis</h2><ul id="a"><li class="x">Jeden<br></li><li data-q="1">Dva</li></ul>`
    )
    const second = findNode(tree, "body > ul:nth-child(2) > li:nth-child(2)")!
    expect(second).toMatchObject({
      tag: "li",
      text: "Dva",
      attrs: 'data-q="1"',
    })
    expect(nodeLabel(tree[1])).toBe("ul#a")
    expect(tree[1].attrs).toBe("")
  })
})

describe("box model", () => {
  it("vrstvy sa skladajú okolo border-boxu", () => {
    const r = layerRects(contentBox)
    expect(r.margin).toEqual({ x: 0, y: 0, w: 282, h: 106 })
    expect(r.content).toEqual({ x: 41, y: 41, w: 200, h: 24 })
    expect(totalSize(contentBox, "w")).toEqual({
      parts: [5, 20, 200, 20, 5],
      total: 250,
    })
  })
  it("porovná box-sizing z oboch strán", () => {
    for (const box of [contentBox, borderBox]) {
      const { width, rows } = compareSizing(box)
      expect(width).toBe(200)
      expect(rows.map((r) => [r.total, r.content])).toEqual([
        [250, 200],
        [200, 150],
      ])
      expect(rows.find((r) => r.active)?.sizing).toBe(box.sizing)
    }
  })
  it("pozná kolaps marginov", () => {
    expect(verticalGaps([contentBox, secondBox])).toEqual([
      { from: 0, gap: 16, bottom: 16, top: 16, collapsed: true },
    ])
    const apart = { ...secondBox, rect: { ...secondBox.rect, y: 122 } }
    expect(verticalGaps([contentBox, apart])[0].collapsed).toBe(false)
  })
})

describe("overlay v scenári", () => {
  it("neznámu hodnotu odmietne", () => {
    expect(() =>
      cssScenario({
        html: "<p>a</p>",
        overlay: "neznamy" as never,
        steps: [{ id: "a", title: "a", explain: "a", css: "p{color:red}" }],
      })
    ).toThrow(/neznámy overlay/)
  })
})
