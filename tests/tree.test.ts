import { join } from "node:path"

import { describe, expect, it } from "vitest"

import { loadContent } from "@/lib/content/load"
import { scanContent } from "@/lib/content/scan"
import { buildTree } from "@/lib/content/tree"

const root = join(__dirname, "fixtures/content")

describe("scanContent", () => {
  const scanned = scanContent(root)
  it("nájde kapitoly a ignoruje _ priečinky", () => {
    expect(scanned.map((c) => c.dir)).toEqual(["01-a", "02-b"].sort())
  })
  it("vráti iba .mdx lekcie bez _ súborov a .steps.ts", () => {
    const a = scanned.find((c) => c.dir === "01-a")!
    expect(a.lessonFiles.sort()).toEqual(["01-prva.mdx", "02-druha.mdx", "03-koncept.mdx"])
    expect(a.metaPath).toMatch(/_meta\.json$/)
  })
})

describe("buildTree", () => {
  const loaded = loadContent(root, scanContent(root))
  it("zoradí a vyplní názvy", () => {
    const tree = buildTree(loaded, false)
    expect(tree.map((c) => c.title)).toEqual(["Alfa", "B"])
    expect(tree[0].lessons.map((l) => l.slug)).toEqual(["prva", "druha"])
  })
  it("vynechá koncepty bez includeDrafts", () => {
    expect(buildTree(loaded, true)[0].lessons).toHaveLength(3)
  })
})
