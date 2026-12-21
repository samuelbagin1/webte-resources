import { describe, expect, it } from "vitest"

import { editCode } from "@/lib/edit/code"
import { controlValue, editClasses, sliderPosition } from "@/lib/edit/controls"
import {
  editedCss,
  hasEdits,
  NO_EDITS,
  setValue,
  toggle,
} from "@/lib/edit/edits"
import { nudge, numberTokens, replaceNumber } from "@/lib/edit/numbers"
import { previewOverride } from "@/lib/edit/override"
import { editWatches } from "@/lib/edit/watch"
import { toChangeRows } from "@/lib/diff/style-diff"
import { cssScenario } from "@/lib/scenario/css"
import { cssPlayground } from "@/lib/scenario/playground"
import { tailwindClassMap } from "@/lib/scenario/tailwind-map"

const scenario = cssScenario({
  html: `<div class="k">A</div>`,
  watch: { selector: ".k", props: ["width"] },
  numbers: [{ selector: ".k", prop: "width", min: 0, max: 300 }],
  controls: [
    {
      type: "slider",
      selector: ".k",
      prop: "margin",
      min: 0,
      max: 40,
      tw: "m-[{value}]",
    },
  ],
  toggles: true,
  steps: [
    { id: "a", title: "a", explain: "a", css: ".k { width: 200px; }" },
    {
      id: "b",
      title: "b",
      explain: "b",
      css: ".k { padding: 20px; }\np { color: red; }",
    },
  ],
})

describe("čísla v hodnote", () => {
  it("nájde čísla s jednotkou, farbu vynechá", () => {
    expect(numberTokens("5px solid #333").map((t) => t.value)).toEqual([5])
    expect(numberTokens("10px 2em 0").map((t) => t.unit)).toEqual([
      "px",
      "em",
      "",
    ])
    expect(numberTokens("repeat(2, 1fr)").map((t) => t.value)).toEqual([2, 1])
  })
  it("nahradí jedno číslo a nule bez jednotky dá px", () => {
    expect(replaceNumber("10px 20px", 1, 8)).toBe("10px 8px")
    expect(replaceNumber("0", 0, 4)).toBe("4px")
  })
  it("orezáva do rozsahu", () => {
    expect(nudge(298, 5, { min: 0, max: 300 })).toBe(300)
    expect(nudge(1, -5, { min: 0, max: 300 })).toBe(0)
    expect(nudge(0.2, 1, { min: 0, max: 1, step: 0.1 })).toBe(0.3)
  })
})

describe("model úprav", () => {
  it("bez úprav vráti CSS kroku a hodnota rovná pôvodnej úpravu zruší", () => {
    const css = scenario.css[0]
    expect(editedCss(css, NO_EDITS)).toBe(css)
    const changed = setValue(NO_EDITS, ".k", "width", "10px", "200px")
    expect(hasEdits(changed)).toBe(true)
    expect(editedCss(css, changed)).toContain("width: 10px")
    expect(hasEdits(setValue(changed, ".k", "width", "200px", "200px"))).toBe(
      false
    )
  })
  it("vypne deklaráciu aj celé pravidlo a zapne ich späť", () => {
    const css = scenario.css[1]
    expect(editedCss(css, toggle(NO_EDITS, ".k", "padding"))).not.toContain(
      "padding"
    )
    const rule = toggle(NO_EDITS, ".k")
    expect(editedCss(css, rule)).toBe("p {\n  color: red;\n}")
    expect(hasEdits(toggle(rule, ".k"))).toBe(false)
  })
  it("pridá deklaráciu, ktorú krok nemá", () => {
    const edits = setValue(NO_EDITS, ".k", "margin", "8px")
    expect(editedCss(scenario.css[0], edits)).toContain("margin: 8px")
    expect(controlValue(scenario.controls[0], scenario.css[0], edits)).toBe(
      "8px"
    )
    expect(sliderPosition(scenario.controls[0], "8px")).toBe(8)
    expect(sliderPosition(scenario.controls[0])).toBe(0)
  })
  it("sledovanie úprav dopĺňa sledovanie kroku", () => {
    const edits = toggle(NO_EDITS, "p")
    const watches = editWatches(scenario.css[1], edits, scenario.watches[1])
    expect(watches).toEqual([
      { selector: "p", props: ["color"] },
      { selector: ".k", props: ["width"] },
    ])
  })
  it("override nesie CSS, triedy a sledovanie", () => {
    expect(previewOverride(scenario, 0, NO_EDITS)).toBeNull()
    const edits = setValue(NO_EDITS, ".k", "margin", "8px")
    expect(previewOverride(scenario, 0, edits)).toMatchObject({
      classes: { ".k": "m-[8px]" },
    })
    expect(editClasses(scenario.controls, edits)).toEqual({ ".k": "m-[8px]" })
  })
  it("trieda úpravy nahradí triedu rovnakej skupiny", () => {
    const map = tailwindClassMap(
      `<div class="k">A</div>`,
      { ".k": "m-2 p-1" },
      [".k"],
      { ".k": "m-[8px]" }
    )
    expect(Object.values(map)).toEqual(["k m-[8px] p-1"])
  })
})

describe("kód s úpravami", () => {
  const at = (step: number, edits = NO_EDITS) =>
    editCode(scenario.code.css, scenario.css[step], step, edits)

  it("ukáže hodnoty kroku a budúce riadky nechá neupraviteľné", () => {
    const { code, refs } = at(0)
    const future = code.lines.indexOf("  padding: 20px;")
    expect(refs[future]).toBeNull()
    expect(refs[code.lines.indexOf("  width: 200px;")]).toMatchObject({
      selector: ".k",
      prop: "width",
    })
  })
  it("pridá riadok pred koniec pravidla a označí zmenené a vypnuté", () => {
    let edits = setValue(NO_EDITS, ".k", "margin", "8px")
    edits = setValue(edits, ".k", "width", "100px")
    edits = toggle(edits, "p", "color")
    const { code, refs, copy } = at(1, edits)
    const margin = code.lines.indexOf("  margin: 8px;")
    expect(code.lines[margin + 1]).toBe("}")
    expect(code.introducedAt[margin]).toBe(1)
    const width = code.lines.indexOf("  width: 100px;")
    expect(code.changedAt![width]).toContain(1)
    expect(refs[code.lines.indexOf("  color: red;")]!.off).toBe(true)
    expect(copy).not.toContain("color: red")
  })
})

describe("riadky pre viac sledovaní", () => {
  it("vyberie zmeny všetkých sledovaných selektorov v poradí sledovaní", () => {
    const rows = toChangeRows(
      [
        { selector: "p", prop: "color", before: "red", after: "blue" },
        { selector: ".k", prop: "width", before: "1px", after: "2px" },
      ],
      {
        watch: [
          { selector: ".k", props: ["width"] },
          { selector: "p", props: ["color"] },
        ],
      }
    ).rows
    expect(rows.map((r) => r.selector)).toEqual([".k", "p"])
  })
})

describe("scenár s interakciami", () => {
  const step = { id: "a", title: "a", explain: "a", css: "p { color: red; }" }

  it("odmietne číslo, ktoré žiadny krok nemá, a zlý rozsah", () => {
    expect(() =>
      cssScenario({
        html: "<p>a</p>",
        steps: [step],
        numbers: [{ selector: "p", prop: "color", min: 0, max: 1 }],
      })
    ).toThrow(/žiadny krok/)
    expect(() =>
      cssScenario({
        html: "<p>a</p>",
        steps: [step],
        controls: [
          { type: "slider", selector: "p", prop: "margin", min: 2, max: 2 },
        ],
      })
    ).toThrow(/min musí byť/)
  })
  it("ihrisko je scenár s jedným krokom a smie meniť iba ovládačmi", () => {
    const play = cssPlayground({
      html: "<p>a</p>",
      css: "p { margin: 0; }",
      toggles: true,
    })
    expect(play.steps).toHaveLength(1)
    expect(play.toggles).toBe(true)
  })
  it("krok s atribútmi bez css nastaví inline štýl a ukáže ho v HTML", () => {
    const s = cssScenario({
      html: `<h1 id="h">N</h1>`,
      steps: [
        { id: "a", title: "a", explain: "a", css: "h1 { color: red; }" },
        {
          id: "b",
          title: "b",
          explain: "b",
          attrs: { h1: { style: "color: green" } },
        },
      ],
    })
    const path = "body > h1:nth-child(1)"
    expect(s.attrs[0][path]).toEqual({ style: null })
    expect(s.attrs[1][path]).toEqual({ style: "color: green" })
    expect(s.targets[1]).toBe("h1")
    const at = s.code.html.lines.indexOf('  style="color: green"')
    expect(s.code.html.introducedAt[at]).toBe(1)
  })
  it("class a obslužné atribúty odmietne", () => {
    for (const name of ["class", "onclick"]) {
      expect(() =>
        cssScenario({
          html: "<p>a</p>",
          steps: [{ ...step, attrs: { p: { [name]: "x" } } }],
        })
      ).toThrow(/nepovolený atribút/)
    }
  })
})
