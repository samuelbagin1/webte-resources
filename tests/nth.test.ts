import { describe, expect, it } from "vitest"

import { buildBadges } from "@/lib/nth-badges"
import {
  formulaText,
  matchingIndices,
  nthTable,
  orderOf,
  parseFormula,
  parseNthSelector,
} from "@/lib/nth"

describe("parseFormula", () => {
  it.each([
    ["odd", { a: 2, b: 1 }],
    ["even", { a: 2, b: 0 }],
    ["n+2", { a: 1, b: 2 }],
    ["-n+3", { a: -1, b: 3 }],
    ["2n + 1", { a: 2, b: 1 }],
    ["3n", { a: 3, b: 0 }],
    ["+n", { a: 1, b: 0 }],
    ["-2n-1", { a: -2, b: -1 }],
    ["4", { a: 0, b: 4 }],
    ["-3", { a: 0, b: -3 }],
  ])("%s", (text, expected) => {
    expect(parseFormula(text)).toEqual(expected)
  })
  it.each(["", "n+", "2x+1", "abc", "n 2"])("neplatné: %s", (text) => {
    expect(parseFormula(text)).toBeNull()
  })
})

describe("matchingIndices", () => {
  it("odd, even a n+2 medzi 7 súrodencami", () => {
    expect(matchingIndices(7, parseFormula("odd")!)).toEqual([1, 3, 5, 7])
    expect(matchingIndices(7, parseFormula("even")!)).toEqual([2, 4, 6])
    expect(matchingIndices(7, parseFormula("n+2")!)).toEqual([2, 3, 4, 5, 6, 7])
  })
  it("-n+3 vyberie prvé tri, konštanta jeden", () => {
    expect(matchingIndices(7, parseFormula("-n+3")!)).toEqual([1, 2, 3])
    expect(matchingIndices(7, parseFormula("5")!)).toEqual([5])
    expect(matchingIndices(3, parseFormula("5")!)).toEqual([])
  })
  it("záporné krok a nulový počet", () => {
    expect(matchingIndices(10, parseFormula("-3n+10")!)).toEqual([1, 4, 7, 10])
    expect(matchingIndices(0, parseFormula("n")!)).toEqual([])
  })
})

describe("orderOf a formulaText", () => {
  it("počíta od konca", () => {
    expect(orderOf(7, 7, true)).toBe(1)
    expect(orderOf(5, 7, true)).toBe(3)
    expect(orderOf(5, 7, false)).toBe(5)
  })
  it("zapíše vzorec", () => {
    expect(formulaText({ a: 1, b: 2 })).toBe("n+2")
    expect(formulaText({ a: -1, b: 3 })).toBe("-n+3")
    expect(formulaText({ a: 2, b: 0 })).toBe("2n")
    expect(formulaText({ a: 0, b: 4 })).toBe("4")
  })
})

describe("nthTable", () => {
  it("n+2 rastie, kým sa zmestí do počtu", () => {
    const rows = nthTable({ a: 1, b: 2 }, 4)
    expect(rows.map((r) => r.value)).toEqual([2, 3, 4, 5])
    expect(rows.map((r) => r.valid)).toEqual([true, true, true, false])
  })
  it("-n+3 klesá a končí pri 0", () => {
    const rows = nthTable({ a: -1, b: 3 }, 7)
    expect(rows.map((r) => r.value)).toEqual([3, 2, 1, 0])
    expect(rows[3].valid).toBe(false)
  })
  it("konštanta má jeden riadok, 2n začína neplatnou nulou", () => {
    expect(nthTable({ a: 0, b: 4 }, 7)).toHaveLength(1)
    expect(nthTable({ a: 2, b: 0 }, 7)[0]).toEqual({
      n: 0,
      value: 0,
      valid: false,
    })
  })
})

describe("parseNthSelector", () => {
  it("nth-of-type(even) na tr", () => {
    expect(parseNthSelector("tr:nth-of-type(even)")).toMatchObject({
      tag: "tr",
      formula: { a: 2, b: 0 },
      fromEnd: false,
      ofType: true,
    })
  })
  it("posledná pseudotrieda v zloženom selektore", () => {
    expect(parseNthSelector("tr:nth-last-child(-n+3) td")).toMatchObject({
      tag: "tr",
      formula: { a: -1, b: 3 },
      fromEnd: true,
      ofType: false,
      source: ":nth-last-child(-n+3)",
      candidates: "tr",
      matched: "tr:nth-last-child(-n+3)",
    })
    expect(parseNthSelector("tr:last-child td:last-child")).toMatchObject({
      tag: "td",
      fromEnd: true,
      formula: { a: 0, b: 1 },
    })
  })
  it("kandidáti a zhody pri zloženom selektore", () => {
    const s = parseNthSelector("tr:last-child td:last-child")!
    expect(s.candidates).toBe("tr:last-child td")
    expect(s.matched).toBe("tr:last-child td:last-child")
  })
  it("vzorec s medzerami a bez pseudotriedy", () => {
    expect(parseNthSelector("td:nth-child(n + 2)")?.formula).toEqual({
      a: 1,
      b: 2,
    })
    expect(parseNthSelector("th, td")).toBeNull()
    expect(parseNthSelector("td:nth-child(abc)")).toBeNull()
  })
})

describe("buildBadges", () => {
  const r = (y: number) => ({ x: 0, y, w: 10, h: 10 })
  const paths = [
    "b > t > tr:nth-child(1)",
    "b > t > tr:nth-child(2)",
    "b > t > tr:nth-child(3)",
  ]
  it("číslo zľava a zhody", () => {
    const { badges, count } = buildBadges(
      { fromEnd: false, formula: { a: 2, b: 0 } },
      paths,
      new Set([paths[1]]),
      [r(0), r(10), r(20)]
    )
    expect(count).toBe(3)
    expect(badges.map((b) => [b.order, b.matched])).toEqual([
      [1, false],
      [2, true],
      [3, false],
    ])
  })
  it("číslo od konca, skupiny podľa rodiča", () => {
    const two = [
      "a > td:nth-child(1)",
      "a > td:nth-child(2)",
      "c > td:nth-child(1)",
    ]
    const { badges, count } = buildBadges(
      { fromEnd: true, formula: { a: 0, b: 1 } },
      two,
      new Set([two[1], two[2]]),
      [r(0), r(1), r(2)]
    )
    expect(count).toBe(2)
    expect(badges.map((b) => [b.order, b.matched])).toEqual([
      [2, false],
      [1, true],
      [1, true],
    ])
  })
})
