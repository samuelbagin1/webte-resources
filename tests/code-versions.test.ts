import { describe, expect, it } from "vitest"

import {
  codeAt,
  computeLineMarks,
  copyTextAt,
  type CodeVersions,
} from "@/lib/code/line-marks"
import { editCode } from "@/lib/edit/code"
import { NO_EDITS } from "@/lib/edit/edits"
import { cssScenario } from "@/lib/scenario/css"

const step = (id: string) => ({ id, title: id, explain: id })

const scene = cssScenario({
  html: `<div class="k">A</div>`,
  steps: [
    { ...step("a"), css: ".k { padding: 8px; }", tw: { ".k": "px-4 py-2" } },
    { ...step("b"), css: ".k { color: red; }", tw: { ".k": "text-red-700" } },
    { ...step("c"), css: ".k { padding: 2px; }", tw: { ".k": "p-2" } },
  ],
})

const marks = (code: CodeVersions, n: number) =>
  computeLineMarks(code, n).map((m) => m.mark)

describe("CSS: text platný v kroku", () => {
  const { css } = scene.code
  const at = css.lines.indexOf("  padding: 2px;")

  it("pred prepisom ukazuje pôvodnú hodnotu na tom istom riadku", () => {
    expect(codeAt(css, 0)[at]).toBe("  padding: 8px;")
    expect(codeAt(css, 1)[at]).toBe("  padding: 8px;")
    expect(codeAt(css, 2)[at]).toBe("  padding: 2px;")
    expect(codeAt(css, 0)).toHaveLength(css.lines.length)
    expect(marks(css, 2)[at]).toBe("changed")
  })
  it("kopíruje iba to, čo platí v kroku", () => {
    expect(copyTextAt(css, 0)).toBe(".k {\n  padding: 8px;\n}")
    expect(copyTextAt(css, Infinity)).toBe(
      ".k {\n  padding: 2px;\n  color: red;\n}"
    )
  })
  it("záložka s úpravami ukazuje a kopíruje stav kroku", () => {
    const { code, copy } = editCode(css, scene.css[0], 0, NO_EDITS)
    expect(code.lines[at]).toBe("  padding: 8px;")
    expect(copy).toBe(".k {\n  padding: 8px;\n}")
  })
})

describe("Tailwind: nahradené triedy", () => {
  const { tailwind } = scene.code

  it("riadky nezmiznú a ukazujú triedy platné v kroku", () => {
    expect(codeAt(tailwind, 0).slice(2, 4)).toEqual(["  px-4", "  py-2"])
    expect(codeAt(tailwind, 2).slice(2, 4)).toEqual(["  p-2", "  py-2"])
    expect(marks(tailwind, 1)[3]).toBe("plain")
    expect(marks(tailwind, 2).slice(2, 4)).toEqual(["changed", "removed"])
  })
  it("odstránený riadok sa neskôr nekopíruje", () => {
    expect(copyTextAt(tailwind, 2)).not.toContain("py-2")
    expect(copyTextAt(tailwind, 1)).toContain("py-2")
    expect(marks(tailwind, Infinity)[3]).toBe("gone")
  })
})

describe("HTML: atribúty kroku", () => {
  const s = cssScenario({
    html: `<h1 style="color: red">N</h1>`,
    steps: [
      { ...step("a"), css: "h1 { margin: 0; }" },
      { ...step("b"), attrs: { h1: { style: "color: green" } } },
    ],
  })
  it("pred krokom ukazuje pôvodnú hodnotu atribútu", () => {
    expect(codeAt(s.code.html, 0)[1]).toBe('  style="color: red"')
    expect(codeAt(s.code.html, 1)[1]).toBe('  style="color: green"')
  })
})
