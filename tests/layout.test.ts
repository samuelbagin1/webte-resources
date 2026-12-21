import { describe, expect, it } from "vitest"

import { areaCells, flexFacts, gridFacts, trackSizes } from "@/lib/css/layout"

import { flexRow, gridAreas, styled } from "./fixtures/visualizers/axis"

describe("flexFacts", () => {
  it("osi, poradie a voľné miesto v riadku", () => {
    const facts = flexFacts(flexRow.container, flexRow.items)
    expect(facts).toMatchObject({ horizontal: true, reverse: false, gap: 10 })
    expect(facts.lines).toEqual([{ items: [0, 1, 2], free: 160 }])
  })
  it("zalomenie vytvorí druhý riadok a order mení poradie", () => {
    const container = styled(0, 0, 200, 80, {
      display: "flex",
      "flex-direction": "row-reverse",
    })
    const facts = flexFacts(container, [
      styled(50, 0, 100, 40),
      styled(150, 0, 50, 40, { order: "-1" }),
      styled(100, 40, 100, 40, { order: "1" }),
    ])
    expect(facts.reverse).toBe(true)
    expect(facts.lines.map((l) => l.items)).toEqual([[0, 1], [2]])
  })
})

describe("gridFacts", () => {
  it("stopy, čiary s medzerou a oblasti", () => {
    const facts = gridFacts(gridAreas.container)
    expect(facts.columns).toEqual([120, 200])
    expect(facts.columnLines).toEqual([0, 130, 330])
    expect(facts.areas[0]).toEqual({
      name: "hlavicka",
      rect: { x: 0, y: 0, w: 330, h: 40 },
    })
  })
  it("mená čiar sa zahodia a bodka je prázdna bunka", () => {
    expect(trackSizes("[a] 10px [b] 20px")).toEqual([10, 20])
    expect([...areaCells('"a ." "a b"').keys()]).toEqual(["a", "b"])
  })
})
