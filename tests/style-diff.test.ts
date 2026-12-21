import { describe, expect, it } from "vitest"

import { normalizeColors } from "@/lib/diff/color"
import { propLabel } from "@/lib/diff/prop-labels"
import { roundPx, toChangeRows, type ChangeItem } from "@/lib/diff/style-diff"

const it_ = (
  prop: string,
  before: string,
  after: string,
  selector = ".karta"
): ChangeItem => ({
  selector,
  prop,
  before,
  after,
})
const sides = (p: string, a: string, b: string) =>
  ["top", "right", "bottom", "left"].map((s) => it_(`${p}-${s}`, a, b))

describe("toChangeRows", () => {
  it("pomenuje vlastnosti po slovensky", () => {
    const { rows } = toChangeRows([
      it_("width", "200px", "240px"),
      it_("box-height", "20px", "60px"),
    ])
    expect(rows.map((r) => [r.label, r.before, r.after])).toEqual([
      ["šírka", "200px", "240px"],
      ["výška boxu", "20px", "60px"],
    ])
  })

  it("zlúči štyri rovnaké strany do jedného riadku", () => {
    const { rows } = toChangeRows(sides("padding", "0px", "20px"))
    expect(rows).toHaveLength(1)
    expect(rows[0]).toMatchObject({
      prop: "padding",
      label: "padding",
      before: "0px",
      after: "20px",
    })
  })

  it("nezlučuje, keď sa strany líšia alebo chýbajú", () => {
    const diff = [...sides("margin", "0px", "16px")]
    diff[1] = it_("margin-right", "0px", "8px")
    expect(toChangeRows(diff).rows.map((r) => r.label)).toEqual([
      "margin hore",
      "margin vpravo",
      "margin dole",
      "margin vľavo",
    ])
    expect(
      toChangeRows(sides("padding", "0px", "5px").slice(0, 3)).rows
    ).toHaveLength(3)
  })

  it("zlučuje aj šírku okraja", () => {
    const { rows } = toChangeRows(
      sides("border", "0px", "2px").map((i) => ({
        ...i,
        prop: `${i.prop}-width`,
      }))
    )
    expect(rows).toHaveLength(1)
    expect(rows[0]).toMatchObject({
      prop: "border-width",
      label: "šírka okraja",
    })
  })

  it("normalizuje farby na hex", () => {
    const { rows } = toChangeRows([
      it_("background-color", "rgba(0, 0, 0, 0)", "rgb(219, 234, 254)"),
      it_("color", "rgb(0, 0, 0)", "rgba(0, 0, 0, 0.5)"),
    ])
    expect(rows.map((r) => [r.before, r.after])).toEqual([
      ["transparent", "#dbeafe"],
      ["#000000", "rgba(0,0,0,0.5)"],
    ])
  })

  it("filtruje podľa watch a radí podľa jeho poradia", () => {
    const items = [
      it_("margin-top", "0px", "16px"),
      it_("color", "red", "blue"),
      it_("width", "200px", "240px"),
      it_("width", "1px", "2px", "p"),
      ...sides("padding", "0px", "20px"),
    ]
    const { rows, more } = toChangeRows(items, {
      watch: { selector: ".karta", props: ["width", "padding", "margin"] },
    })
    expect(rows.map((r) => r.prop)).toEqual(["width", "padding", "margin-top"])
    expect(more).toBe(0)
  })

  it("watch width zahŕňa box-width", () => {
    const { rows } = toChangeRows([it_("box-width", "200px", "240px")], {
      watch: { selector: ".karta", props: ["width"] },
    })
    expect(rows).toHaveLength(1)
  })

  it("max a more", () => {
    const items = ["a", "b", "c", "d", "e", "f", "g"].map((p) =>
      it_(`x-${p}`, "1", "2")
    )
    const r = toChangeRows(items)
    expect(r.rows).toHaveLength(5)
    expect(r.more).toBe(2)
    const r2 = toChangeRows(items, { max: 2 })
    expect([r2.rows.length, r2.more]).toEqual([2, 5])
  })

  it("isEmpty a vynechanie nezmenených", () => {
    expect(toChangeRows([]).isEmpty).toBe(true)
    expect(
      toChangeRows([it_("color", "rgb(0, 0, 0)", "rgb(0,0,0)")]).isEmpty
    ).toBe(true)
    expect(
      toChangeRows([it_("color", "red", "blue")], {
        watch: { selector: ".x", props: ["color"] },
      }).isEmpty
    ).toBe(true)
  })

  it("prázdna hodnota sa zobrazí ako pomlčka", () => {
    expect(toChangeRows([it_("width", "", "10px")]).rows[0].before).toBe("—")
  })
})

describe("propLabel a normalizeColors", () => {
  it("známe, strany a záloha", () => {
    expect(propLabel("padding-left")).toBe("padding vľavo")
    expect(propLabel("border-top-width")).toBe("šírka okraja hore")
    expect(propLabel("font-size")).toBe("veľkosť písma")
    expect(propLabel("text-align")).toBe("zarovnanie textu")
    expect(propLabel("grid-area")).toBe("grid-area")
  })
  it("farby v zloženej hodnote", () => {
    expect(normalizeColors("2px solid rgb(107, 121, 128)")).toBe(
      "2px solid #6b7980"
    )
    expect(normalizeColors("rgb(0 0 0 / 50%)")).toBe("rgba(0,0,0,0.5)")
  })
})

describe("toChangeRows: rovnaká zmena viacerých prvkov", () => {
  it("sa ukáže raz s počtom prvkov", () => {
    const { rows } = toChangeRows(
      Array.from({ length: 4 }, () => it_("text-align", "left", "right", "td"))
    )
    expect(rows).toHaveLength(1)
    expect(rows[0]).toMatchObject({ selector: "td", count: 4 })
  })

  it("rôzne hodnoty ostávajú samostatné riadky", () => {
    const { rows } = toChangeRows([
      it_("width", "10px", "20px", "td"),
      it_("width", "10px", "20px", "td"),
      it_("width", "30px", "40px", "td"),
    ])
    expect(rows.map((r) => r.count)).toEqual([2, 1])
  })

  it("zlúči strany aj pri viacerých prvkoch", () => {
    const items = [
      ...sides("padding", "0px", "4px"),
      ...sides("padding", "0px", "4px"),
    ]
    const { rows } = toChangeRows(items)
    expect(rows).toHaveLength(1)
    expect(rows[0]).toMatchObject({ prop: "padding", count: 2 })
  })
})

describe("toChangeRows: zaokrúhlenie px", () => {
  it("najviac 1 desatinné miesto bez koncovej .0", () => {
    const { rows } = toChangeRows([
      it_("width", "84.6875px", "100.04px"),
      it_("padding-left", "0.25px", "12.96px"),
    ])
    expect(rows.map((r) => [r.before, r.after])).toEqual([
      ["84.7px", "100px"],
      ["0.3px", "13px"],
    ])
  })
  it("zloženú hodnotu a mínus nuly", () => {
    expect(roundPx("1.55px 2px -0.04px")).toBe("1.6px 2px 0px")
  })
})

describe("toChangeRows: šírka a šírka boxu", () => {
  it("box sa skryje, keď má rovnakú zmenu ako vypočítaná hodnota", () => {
    const { rows } = toChangeRows([
      it_("width", "100px", "120.0px"),
      it_("box-width", "100px", "120px"),
      it_("height", "20px", "40px"),
      it_("box-height", "20px", "40px"),
    ])
    expect(rows.map((r) => r.prop)).toEqual(["width", "height"])
  })
  it("box sa ukáže, keď sa líši od vypočítanej hodnoty", () => {
    const { rows } = toChangeRows([
      it_("width", "200px", "200px"),
      it_("box-width", "200px", "240px"),
      it_("height", "20px", "20px"),
      it_("box-height", "20px", "60px"),
    ])
    expect(rows.map((r) => r.label)).toEqual(["šírka boxu", "výška boxu"])
  })
  it("ukáže obe, keď sa líšia", () => {
    const { rows } = toChangeRows([
      it_("width", "100px", "120px"),
      it_("box-width", "100px", "140px"),
    ])
    expect(rows.map((r) => r.prop)).toEqual(["width", "box-width"])
  })
})
