import { describe, expect, it } from "vitest"

import { parseName } from "@/lib/content/slug"

describe("parseName", () => {
  it("rozdelí NN-slug na poradie a slug", () => {
    expect(parseName("07-tabulka")).toEqual({ order: 7, slug: "tabulka" })
    expect(parseName("02-box-model.mdx")).toEqual({ order: 2, slug: "box-model" })
  })
  it("odmietne názvy bez poradia a pomocné súbory", () => {
    expect(parseName("tabulka")).toBeNull()
    expect(parseName("01-x.steps.ts")).toBeNull()
  })
})
