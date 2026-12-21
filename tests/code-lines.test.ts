import { describe, expect, it } from "vitest"

import { computeLineMarks, type CodeVersions } from "@/lib/code/line-marks"
import { lineTargets, lineToStep } from "@/lib/code/line-to-step"
import { resolveTab } from "@/lib/code/tabs"

const versions: CodeVersions = {
  lines: [".karta {", "  width: 200px;", "  padding: 8px;", "}"],
  introducedAt: [0, 1, 2, 0],
  changedAt: [[], [3], [], []],
  focusAt: [[0], [], [2, 1]],
}

const marks = (step: number) =>
  computeLineMarks(versions, step).map((s) => s.mark)

describe("computeLineMarks", () => {
  it("krok 0: nové sú riadky kroku 0, ostatné stlmené", () => {
    expect(marks(0)).toEqual(["new", "dim", "dim", "new"])
  })
  it("riadok, ktorý už platí, je plain", () => {
    expect(marks(1)).toEqual(["plain", "new", "dim", "plain"])
  })
  it("zmenený riadok je changed iba v kroku zmeny", () => {
    expect(marks(3)[1]).toBe("changed")
    expect(marks(2)[1]).toBe("plain")
  })
  it("focus je nezávislý príznak a stlmený riadok ho nemá", () => {
    expect(computeLineMarks(versions, 0)[0]).toEqual({
      mark: "new",
      focus: true,
    })
    const s2 = computeLineMarks(versions, 2)
    expect(s2[2]).toEqual({ mark: "new", focus: true })
    expect(s2[1]).toEqual({ mark: "plain", focus: true })
    const dimFocus = computeLineMarks({ ...versions, focusAt: [[2]] }, 0)[2]
    expect(dimFocus).toEqual({ mark: "dim", focus: false })
  })
  it("Infinity znamená hotovo: nič nie je stlmené ani nové", () => {
    expect(marks(Infinity)).toEqual(["plain", "plain", "plain", "plain"])
  })
  it("chýbajúci introducedAt sa berie ako krok 0", () => {
    const v = { lines: ["a", "b"], introducedAt: [1] }
    expect(computeLineMarks(v, 0).map((s) => s.mark)).toEqual(["dim", "new"])
  })
})

describe("lineToStep", () => {
  it("vráti krok, v ktorom riadok pribudol", () => {
    expect(lineToStep([0, 1, 2], 2)).toBe(2)
  })
  it("neplatné údaje nemajú cieľ", () => {
    expect(lineToStep([0, -1, NaN, 1.5], 1)).toBeNull()
    expect(lineToStep([0, -1, NaN, 1.5], 2)).toBeNull()
    expect(lineToStep([0, -1, NaN, 1.5], 3)).toBeNull()
    expect(lineToStep([0], 5)).toBeNull()
  })
  it("krok mimo rozsahu scény nemá cieľ", () => {
    expect(lineToStep([0, 7], 1, 5)).toBeNull()
  })
  it("lineTargets mapuje všetky riadky", () => {
    expect(lineTargets([0, 3, -1], 4)).toEqual([0, 3, null])
  })
})

describe("resolveTab", () => {
  it("uložená záložka, ak je dostupná", () => {
    expect(resolveTab("tailwind", ["css", "tailwind"])).toBe("tailwind")
  })
  it("inak prvá dostupná", () => {
    expect(resolveTab("tailwind", ["html", "css"])).toBe("html")
    expect(resolveTab(null, ["css"])).toBe("css")
  })
  it("bez záložiek undefined", () => {
    expect(resolveTab("css", [])).toBeUndefined()
  })
})
