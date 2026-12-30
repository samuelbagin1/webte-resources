import { describe, expect, it } from "vitest"

import { positionCss, positionHtml, POSITIONS, STEP } from "@/lib/css/position"

const [relative, absolute, , sticky] = POSITIONS

describe("kód kariet position", () => {
  it("prevedie posun na CSS a na triedy Tailwindu", () => {
    expect(positionCss(relative, { top: -8, left: 40 }, false)).toBe(
      ".stitok {\n  position: relative;\n  top: -8px;\n  left: 40px;\n}"
    )
    expect(positionHtml(relative, { top: -8, left: 40 }, false)).toContain(
      'class="relative -top-2 left-10"'
    )
  })

  it("nula je bez jednotky", () => {
    expect(positionCss(absolute, { top: 0, left: 0 }, false)).toContain(
      "top: 0;\n  left: 0;"
    )
    expect(positionHtml(absolute, { top: 0, left: 0 }, false)).toContain(
      "top-0 left-0"
    )
  })

  it("pozicovaný rodič pribudne v oboch zápisoch", () => {
    expect(positionCss(absolute, absolute.start, true)).toMatch(
      /^\.obal \{\n {2}position: relative;/
    )
    expect(positionHtml(absolute, absolute.start, true)).toMatch(
      /^<div class="relative">/
    )
  })

  it("sticky nemá posun do strany", () => {
    expect(positionCss(sticky, sticky.start, false)).not.toContain("left")
    expect(positionHtml(sticky, sticky.start, false)).not.toContain("left")
  })

  it("každá krajná hodnota má celú triedu Tailwindu", () => {
    for (const { top, left, start } of POSITIONS)
      for (const n of [
        top.min,
        top.max,
        left?.min ?? 0,
        left?.max ?? 0,
        start.top,
        start.left,
      ])
        expect(Math.abs(n) % STEP).toBe(0)
  })
})
