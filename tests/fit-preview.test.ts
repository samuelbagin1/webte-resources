import { describe, expect, it } from "vitest"

import { fitScale, MIN_SCALE } from "@/components/learn/use-fit-preview"

describe("fitScale", () => {
  it("nemení náhľad, do ktorého sa obsah zmestí, a kým šírku nepozná", () => {
    expect(fitScale(560, 320)).toBe(1)
    expect(fitScale(0, 636)).toBe(1)
  })
  it("zmenší širší obsah, najviac po hranicu", () => {
    expect(fitScale(560, 640)).toBeCloseTo(0.875)
    expect(fitScale(300, 900)).toBe(MIN_SCALE)
  })
})
