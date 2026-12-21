import type { NthRulerProps } from "@/components/learn/nth/nth-ruler"

/** Vzorce `an+b` pre `NthRuler`, vrátane číslovania od konca. */
export const nthRulerFixtures: { name: string; props: NthRulerProps }[] = [
  { name: "odd", props: { formula: { a: 2, b: 1 }, count: 8, source: ":nth-child(odd)" } },
  { name: "even", props: { formula: { a: 2, b: 0 }, count: 8, source: ":nth-child(even)" } },
  { name: "od druhého ďalej", props: { formula: { a: 1, b: 2 }, count: 6, source: ":nth-child(n+2)" } },
  { name: "prvé tri", props: { formula: { a: -1, b: 3 }, count: 6, source: ":nth-child(-n+3)" } },
  {
    name: "od konca",
    props: { formula: { a: -1, b: 3 }, count: 6, fromEnd: true, source: ":nth-last-child(-n+3)" },
  },
]
