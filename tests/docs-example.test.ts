import { describe, expect, it } from "vitest"

import { classesAt, cssAt, targetAt } from "@/lib/scenario/css"

import { karta } from "@/tests/fixtures/docs/priklad-karta.steps"

/** Overuje príklad z `docs/obsah.md`, aby sa dokumentácia nerozišla s builderom. */
describe("príklad z docs/obsah.md", () => {
  it("zostaví 4 kroky s kumulatívnym CSS, triedami a cieľom", () => {
    expect(karta.steps).toHaveLength(4)
    expect(cssAt(karta, 3)).toContain("border-radius: 12px;")
    expect(cssAt(karta, 3)).toContain("padding: 20px;")
    expect(classesAt(karta, 3)[".karta"]).toContain("border-4 border-zinc-500")
    expect(targetAt(karta, 1)).toBe(".karta")
  })
})
