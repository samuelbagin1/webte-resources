import { expect, it } from "vitest"

import { parseFormula } from "@/lib/nth"
import { describeFormula } from "@/lib/nth-explain"
import { sampleRows } from "@/lib/nth-sample"

it.each([
  ["2n", "Párne poradia."],
  ["odd", "Nepárne poradia."],
  ["2n+4", "Párne poradia od 4 ďalej."],
  ["2n-1", "Nepárne poradia."],
  ["3n", "Každé 3. poradie, prvé je 3."],
  ["3n-1", "Každé 3. poradie, prvé je 2."],
  ["n", "Každé poradie."],
  ["n+3", "Od poradia 3 ďalej."],
  ["-n+3", "Poradia od 1 do 3."],
  ["-2n+5", "Od poradia 5 nadol po 2."],
  ["4", "Iba poradie 4."],
  ["0", "Nevyberie nič, poradia sa číslujú od 1."],
  ["-n", "Nevyberie nič, poradia sa číslujú od 1."],
])("%s: %s", (text, expected) => {
  expect(describeFormula(parseFormula(text)!)).toBe(expected)
})

it("prvok so sediacim poradím a inou značkou sa nevyberie", () => {
  const picked = (kind: "nth-child" | "nth-of-type" | "nth-last-child", key: "matched" | "wrongTag") =>
    sampleRows(kind, parseFormula("2n")!).flatMap((row, i) => (row[key] ? [i + 1] : []))
  expect(picked("nth-child", "matched")).toEqual([4, 6, 8])
  expect(picked("nth-child", "wrongTag")).toEqual([2])
  expect(picked("nth-of-type", "matched")).toEqual([3, 6])
  expect(picked("nth-of-type", "wrongTag")).toEqual([])
  expect(picked("nth-last-child", "matched")).toEqual([1, 3])
  expect(picked("nth-last-child", "wrongTag")).toEqual([5, 7])
})
