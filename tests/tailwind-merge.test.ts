import { describe, expect, it } from "vitest"

import { classesUpTo, mergeClasses } from "@/lib/scenario/tailwind-merge"

/** Výsledné triedy, keď každá pribudne vo vlastnom kroku. */
function merge(...classes: string[]): string {
  return classesUpTo(
    classes.map((cls, step) => ({ step, classes: [cls] })),
    classes.length - 1
  )
}

describe("konflikt tried podľa skupiny CSS vlastností", () => {
  it.each([
    ["border-[#ccc]", "border-4"],
    ["border-4", "border-[#ccc]"],
    ["border-zinc-500", "border-dashed"],
    ["text-[#000]", "text-[24px]"],
    ["text-right", "text-[24px]"],
    ["text-lg", "text-center"],
    ["bg-[linear-gradient(red,blue)]", "bg-[#fff]"],
    ["flex", "flex-1"],
    ["flex-col", "flex-1"],
    ["shadow-md", "shadow-red-500"],
    ["leading-6", "text-[24px]"],
    ["leading-6", "text-lg"],
    ["px-4", "py-2"],
    ["even:bg-[#F3F3F3]", "odd:bg-[#ddd]"],
    ["p-1", "hover:p-4"],
    ["[&_td]:text-right", "[&_th]:text-left"],
    ["nth-last-2:text-[#0000ff]", "nth-last-2:text-right"],
  ])("%s a %s ostanú obe", (a, b) => {
    expect(merge(a, b)).toBe(`${a} ${b}`)
  })

  it.each([
    ["p-5", "p-8"],
    ["w-[200px]", "w-full"],
    ["px-4", "p-2"],
    ["border-2", "border-4"],
    ["border-[#ccc]", "border-black"],
    ["text-[24px]", "text-lg"],
    ["bg-sky-100", "bg-black"],
    ["flex-col", "flex-row"],
    ["leading-6", "text-lg/7"],
    ["even:bg-[#F3F3F3]", "even:bg-black"],
    ["hover:p-2", "hover:p-4"],
    ["[&_td:nth-child(n+2)]:text-right", "[&_td:nth-child(n+2)]:text-left"],
  ])("%s nahradí %s", (a, b) => {
    expect(merge(a, b)).toBe(b)
  })

  it("skratka nahradí viac starších tried na mieste prvej z nich", () => {
    expect(
      mergeClasses([
        { step: 0, classes: ["px-4", "font-bold", "py-1"] },
        { step: 1, classes: ["p-2"] },
      ])
    ).toEqual([
      {
        cls: "p-2",
        introducedAt: 0,
        changedAt: [1],
        previous: [{ until: 1, cls: "px-4" }],
      },
      { cls: "font-bold", introducedAt: 0, changedAt: [], previous: [] },
      // Nahradená trieda si nechá riadok, len prestane platiť.
      {
        cls: "py-1",
        introducedAt: 0,
        changedAt: [],
        previous: [],
        removedAt: 1,
      },
    ])
  })

  it("neznáme triedy sa nenahrádzajú", () => {
    expect(merge("karta", "karta-velka")).toBe("karta karta-velka")
  })
})
