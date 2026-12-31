import { describe, expect, it } from "vitest"

import { highlightToTokens } from "@/lib/highlight"

describe("highlightToTokens", () => {
  const css = ".a {\n  color: red;\n}"

  it("vráti jeden zoznam tokenov na riadok", async () => {
    const lines = await highlightToTokens(css, "css")
    expect(lines).toHaveLength(3)
  })

  it("zachová text a pridá farby oboch tém", async () => {
    const lines = await highlightToTokens(css, "css")
    expect(lines.map((l) => l.map((t) => t.content).join("")).join("\n")).toBe(css)
    const tokens = lines.flat()
    expect(tokens.some((t) => t.content === "color")).toBe(true)
    expect(tokens.every((t) => "--shiki-light" in t.vars && "--shiki-dark" in t.vars)).toBe(true)
  })

  it("vlastnosť nemá farbu bežného textu", async () => {
    const [line] = await highlightToTokens("uzol.parentNode", "javascript")
    const [object, property] = ["uzol", "parentNode"].map((name) => line.find((t) => t.content.includes(name))!)
    for (const theme of ["--shiki-light", "--shiki-dark"]) expect(property.vars[theme]).not.toBe(object.vars[theme])
  })
})
