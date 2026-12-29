import { createProcessor } from "@mdx-js/mdx"
import { readdirSync, readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"

import markExplanations from "@/lib/content/mark-explanations.mjs"

type Node = {
  type: string
  name?: string
  tagName?: string
  value?: string
  properties?: Record<string, unknown>
  attributes?: { name: string }[]
  children?: Node[]
}

const text = (node: Node): string => node.value ?? (node.children ?? []).map(text).join("")
const marked = (node: Node) =>
  "data-explanation" in (node.properties ?? {}) || !!node.attributes?.some((a) => a.name === "data-explanation")

/** Bloky najvyššej úrovne: čo ostane viditeľné a čo sa skryje. */
async function blocks(source: string) {
  let tree: Node = { type: "root" }
  const capture = () => (root: unknown) => void (tree = structuredClone(root) as Node)
  await createProcessor({ rehypePlugins: [markExplanations, capture] }).process(source)
  const list = tree.children!.filter((n) => n.type !== "text" && n.type !== "mdxjsEsm")
  const label = (n: Node) => n.name ?? n.children?.find((c) => c.name)?.name ?? text(n)
  return {
    shown: list.filter((n) => !marked(n)).map(label),
    hidden: list.filter(marked).map(label),
  }
}

describe("označenie vysvetlení", () => {
  it("ostane nadpis s ukážkou a popis pred ňou, text za ukážkou a ťahák sa skryjú", async () => {
    const result = await blocks(`Úvod\n\n## Float\n\nText\n\n<Scene id="a" />\n\nZa ukážkou\n\n## Zhrnutie\n\n- bod\n\n<Quiz id="q" />\n\n<Cheatsheet>{x}</Cheatsheet>`)
    expect(result.shown).toEqual(["Float", "Text", "Scene", "Quiz"])
    expect(result.hidden.map((t) => t.trim())).toEqual(["Úvod", "Za ukážkou", "Zhrnutie", "bod", "Cheatsheet"])
  })

  it("nadpis drží aj ukážka vo vnorenej sekcii, podnadpis bez ukážky sa skryje", async () => {
    const result = await blocks(`## Vrstvy\n\n### Teória\n\nText\n\n### Vyskúšaj\n\n<Playground />\n\n## Tailwind\n\nText`)
    expect(result.shown).toEqual(["Vrstvy", "Vyskúšaj", "Playground"])
  })

  it("Term v odseku nie je ukážka, blok s ukážkou áno", async () => {
    const result = await blocks(`## A\n\nToto je <Term id="x">pojem</Term>.\n\n<div>\n\n<Scene />\n\n</div>\n\n<div>\n\ntext\n\n</div>`)
    expect(result.shown).toEqual(["A", "Term", "div"])
    expect(result.hidden).toHaveLength(1)
  })

  it("každá lekcia má bez vysvetlení aspoň jednu ukážku; atlas má katalóg tagov", async () => {
    const files = readdirSync("content", { recursive: true }).map(String).filter((f) => f.endsWith(".mdx"))
    expect(files.length).toBeGreaterThan(20)
    for (const file of files) {
      const { shown } = await blocks(readFileSync(`content/${file}`, "utf8").replace(/^---[\s\S]*?\n---/, ""))
      expect(shown.filter((n) => !["Quiz", "OrderQuiz", "PredictCard"].includes(n)), file).not.toEqual([])
      expect(shown, file).not.toContain("Zhrnutie")
      if (file.includes("atlas")) expect(shown).toEqual(["PredictCard", "Tagy", expect.stringContaining("Ukážky na kartách"), "TagAtlas", "Quiz"])
    }
  })
})
