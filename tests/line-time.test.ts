import { describe, expect, it } from "vitest"

import { linesInStep, stepMs } from "@/lib/step/line-time"

describe("tempo prehrávania", () => {
  it("jeden riadok trvá sekundu a krok bez riadkov tiež", () => {
    expect([0, 1, 4].map(stepMs)).toEqual([1000, 1000, 4000])
  })

  it("počíta zvýraznené riadky, inak nové, bez prázdnych", () => {
    const code = { lines: ["a", "", "b", "c"], introducedAt: [0, 0, 0, 1] }
    expect([0, 1, 2].map((n) => linesInStep(code, n))).toEqual([2, 1, 0])
    expect(linesInStep({ ...code, focusAt: [[2]] }, 0)).toBe(1)
  })
})
