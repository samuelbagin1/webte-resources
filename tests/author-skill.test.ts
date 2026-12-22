import { existsSync, readFileSync, readdirSync } from "node:fs"
import { dirname, join, resolve } from "node:path"

import matter from "gray-matter"
import { describe, expect, it } from "vitest"

/** Skill `webte-author` nesmie odkazovať na nič, čo v repozitári nie je. */
const PATH = "skills/webte-author/SKILL.md"
const text = readFileSync(PATH, "utf8")
const { data, content } = matter(text)

const matches = (pattern: RegExp) => [...new Set([...content.matchAll(pattern)].map((m) => m[1]))]

const DIRS = /^(app|components|content|docs|lib|public|scripts|skills|tests|node_modules)\//
/** Prvá časť cesty bez zástupky (`NN-slug`, `<slug>`); tá musí existovať. */
const fixedPart = (path: string) => {
  const parts = path.split("/")
  const open = parts.findIndex((part) => /NN|[<>*]/.test(part))
  return (open < 0 ? parts : parts.slice(0, open)).join("/")
}

const exported = new Set(
  readdirSync("lib/scenario").flatMap((file) =>
    [...readFileSync(join("lib/scenario", file), "utf8").matchAll(/^export (?:function|const) (\w+)/gm)].map((m) => m[1])
  )
)
const mdxMap = readFileSync("components/mdx/index.ts", "utf8").split("mdxComponents = {")[1]

describe("skill webte-author", () => {
  it("má frontmatter, podľa ktorého ho agent vyberie", () => {
    expect(data.name).toBe("webte-author")
    expect(data.description).toContain("pridaj lekciu")
    expect(data.description).toContain("add a new topic")
    expect(data.description.length).toBeLessThanOrEqual(1024)
  })

  it("odkazuje na existujúce súbory", () => {
    const links = matches(/\]\(([^)#\s]+)(?:#[^)]*)?\)/g).filter((l) => !l.startsWith("{"))
    expect(links.length).toBeGreaterThan(8)
    for (const link of links) expect(existsSync(resolve(dirname(PATH), link)), link).toBe(true)
  })

  it("uvádza existujúce cesty", () => {
    const paths = matches(/`([^`\s]+\/[^`\s]*)`/g).filter((path) => DIRS.test(path))
    expect(paths.length).toBeGreaterThan(5)
    for (const path of paths) expect(existsSync(fixedPart(path)), path).toBe(true)
  })

  it("príkazy npm a npx sa dajú spustiť", () => {
    const { scripts } = JSON.parse(readFileSync("package.json", "utf8"))
    const used = matches(/\bnpm run ([\w:-]+)/g)
    expect(used).toContain("new")
    for (const name of used) expect(Object.keys(scripts), name).toContain(name)
    for (const [, spec] of content.matchAll(/playwright test (\S+)/g)) expect(existsSync(spec), spec).toBe(true)
  })

  it("komponenty sú dostupné v MDX", () => {
    const tags = matches(/`<([A-Z]\w+)[^`]*>`/g)
    expect(tags.length).toBeGreaterThan(10)
    for (const tag of tags) expect(mdxMap, tag).toMatch(new RegExp(`\\b${tag}\\b`))
  })

  it("buildery scén existujú", () => {
    const builders = matches(/`(\w+Scenario|\w+Playground|domOverview|linkedCode)`/g)
    expect(builders.length).toBeGreaterThan(10)
    for (const name of builders) expect(exported, name).toContain(name)
  })

  it("mená z kódu v texte existujú", () => {
    expect(readFileSync("scripts/docs/usage-doc.mjs", "utf8")).toContain("export const VISUALIZERS")
    expect(readFileSync("components/shell/agent/read-scenes.ts", "utf8")).toContain("data-user-input")
    expect(existsSync("content/_glossary.json")).toBe(true)
  })
})
