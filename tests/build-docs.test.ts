import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"

import { describe, expect, it } from "vitest"

import { checkLinks } from "../scripts/docs/check-links.mjs"
import { BEGIN, END, injectUsage } from "../scripts/docs/usage-doc.mjs"

describe("injectUsage", () => {
  it("prepíše iba text medzi značkami", () => {
    const text = `pred\n${BEGIN}\nstaré\n${END}\npo`
    expect(injectUsage(text, "nové")).toBe(`pred\n${BEGIN}\nnové\n${END}\npo`)
  })

  it("zlyhá, keď značky chýbajú", () => {
    expect(() => injectUsage("nič", "x")).toThrow(/značky/)
  })
})

describe("checkLinks", () => {
  it("nahlási chýbajúci súbor a ignoruje URL, kotvy, trasy a kód", () => {
    const root = mkdtempSync(join(tmpdir(), "docs-"))
    mkdirSync(join(root, "docs"))
    writeFileSync(join(root, "docs", "a.md"), "# A")
    writeFileSync(
      join(root, "README.md"),
      "[ok](docs/a.md#x) [url](https://x.sk) [k](#k) [trasa](/katalog) `[kod](chyba.md)` [zle](docs/chyba.md)"
    )
    writeFileSync(join(root, "AGENTS.md"), "")
    const errors = checkLinks(root)
    expect(errors).toHaveLength(1)
    expect(errors[0]).toContain("docs/chyba.md")
  })
})
