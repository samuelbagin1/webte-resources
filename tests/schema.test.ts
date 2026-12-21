import { describe, expect, it } from "vitest"

import { parseChapterMeta, parseLessonMeta } from "@/lib/content/schema"

describe("parseLessonMeta", () => {
  it("prijme platný frontmatter", () => {
    const meta = parseLessonMeta({ title: "A", description: "B", level: "zaklad" }, "x.mdx")
    expect(meta.title).toBe("A")
  })
  it("chyba obsahuje cestu a názov poľa", () => {
    expect(() => parseLessonMeta({ description: "B" }, "content/02-css/05-x.mdx")).toThrow(
      /content\/02-css\/05-x\.mdx.*title/,
    )
  })
  it("odmietne neplatnú úroveň", () => {
    expect(() => parseLessonMeta({ title: "A", description: "B", level: "x" }, "p.mdx")).toThrow(/level/)
  })
})

describe("parseChapterMeta", () => {
  it("chyba obsahuje cestu", () => {
    expect(() => parseChapterMeta({ title: 5 }, "content/01/_meta.json")).toThrow(/_meta\.json/)
  })
})
