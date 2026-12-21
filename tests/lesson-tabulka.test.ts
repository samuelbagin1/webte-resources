import { describe, expect, it } from "vitest"

import { classesAt, cssAt, targetAt, watchAt } from "@/lib/scenario/css"
import { parseCss } from "@/lib/scenario/css-parse"
import { parseNthSelector } from "@/lib/nth"

import { finalCss, kviz, tabulka } from "@/content/02-css/07-tabulka.steps"

/** Pravidlá ako množina `selektor{vlastnosť:hodnota}` bez ohľadu na medzery a poradie deklarácií. */
function normalize(css: string): string[] {
  return parseCss(css, "test")
    .map((r) => JSON.stringify(r))
    .sort()
}

describe("lekcia 2.7 Tabuľka", () => {
  it("má 11 krokov s unikátnym id, explain a parity Tailwindu", () => {
    expect(tabulka.steps).toHaveLength(11)
    expect(new Set(tabulka.steps.map((s) => s.id)).size).toBe(11)
    expect(tabulka.hasTailwind).toBe(true)
    tabulka.steps.forEach((step, i) => {
      expect(step.explain.length, step.id).toBeGreaterThan(20)
      expect(step.title, step.id).not.toBe("")
      const added = classesAt(tabulka, i)
      const before = i === 0 ? {} : classesAt(tabulka, i - 1)
      expect(JSON.stringify(added), `tw ${step.id}`).not.toBe(
        JSON.stringify(before)
      )
      expect(watchAt(tabulka, i), `watch ${step.id}`).toBeDefined()
    })
  })

  it("kumulatívne CSS posledného kroku sa rovná 11 pôvodným pravidlám", () => {
    expect(normalize(cssAt(tabulka, 10))).toEqual(normalize(finalCss))
    expect(parseCss(finalCss, "test")).toHaveLength(11)
  })

  it("kroky pridávajú pravidlá po jednom v poradí pôvodnej ukážky", () => {
    tabulka.steps.forEach((_, i) => {
      expect(parseCss(cssAt(tabulka, i), "test")).toHaveLength(i + 1)
    })
  })

  it("kroky 4–11 majú pseudotriedu pre NthRuler", () => {
    const nth = tabulka.steps
      .map((_, i) => parseNthSelector(targetAt(tabulka, i)) !== null)
      .map((has, i) => (has ? i + 1 : 0))
      .filter(Boolean)
    expect(nth).toEqual([4, 5, 6, 7, 8, 9, 10, 11])
    expect(tabulka.overlay).toBe("nth")
  })

  it("kvíz má 3–5 otázok so správnou odpoveďou v možnostiach", () => {
    expect(kviz.length).toBeGreaterThanOrEqual(3)
    expect(kviz.length).toBeLessThanOrEqual(5)
    for (const q of kviz) {
      expect(q.answer).toBeGreaterThanOrEqual(0)
      expect(q.answer).toBeLessThan(q.options.length)
    }
  })

  it("aspoň jedna predpoveď a východiskové CSS vo vrstve base", () => {
    expect(tabulka.steps.some((s) => s.predict)).toBe(true)
    expect(tabulka.base).toMatch(/^@layer base/)
  })
})
