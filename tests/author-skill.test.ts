import { existsSync, readFileSync, readdirSync } from "node:fs"
import { dirname, join, resolve } from "node:path"

import matter from "gray-matter"
import { describe, expect, it } from "vitest"

import { exercises } from "@/components/mdx/exercises"
import { DOM_LABS } from "@/lib/dom/types"
import { OVERLAY_KINDS } from "@/lib/scenario/overlay"

/** Skill `webte-author` nesmie odkazovať na nič, čo v repozitári nie je. */
const PATH = "skills/webte-author/SKILL.md"
const text = readFileSync(PATH, "utf8")
const { data, content } = matter(text)
const CATALOG = "skills/webte-author/references/komponenty.md"
const catalog = readFileSync(CATALOG, "utf8")
const [current, retired] = catalog.split("\n## Vyradené\n")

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
/** Komponenty dostupné v lekciách; prózu a cvičenia pridáva mapa rozbalením. */
const components = [...readFileSync("components/mdx/index.ts", "utf8").split("mdxComponents = {")[1].matchAll(/^ {2}(\w+),$/gm)].map((m) => m[1])
const available = [...components, ...Object.keys(exercises)]
const lessonFiles = readdirSync("content", { recursive: true, encoding: "utf8" }).filter((file) => /\.(mdx|ts)$/.test(file))
const lessons = lessonFiles.map((file) => readFileSync(join("content", file), "utf8")).join("\n")
const tagsIn = (source: string) => [...new Set([...source.matchAll(/`<([A-Z]\w+)/g)].map((m) => m[1]))]

describe("katalóg komponentov", () => {
  it("má každý komponent dostupný v lekcii a žiadny iný", () => {
    expect(components.length).toBeGreaterThan(40)
    for (const name of available) expect(tagsIn(catalog), name).toContain(name)
    for (const name of tagsIn(catalog)) expect(available, name).toContain(name)
  })

  it("vyradené sú práve tie, ktoré žiadna lekcia nepoužíva", () => {
    const unused = components.filter((name) => name !== "Term" && !new RegExp(`<${name}\\b`).test(lessons))
    expect(tagsIn(retired).sort()).toEqual(unused.sort())
  })

  it("pozná každé prekrytie, režim DOM scény a pohľad", () => {
    for (const name of OVERLAY_KINDS) expect(current, name).toContain(`overlay: "${name}"`)
    for (const name of DOM_LABS) expect(lessons.includes(`lab: "${name}"`) ? current : retired, name).toContain(`lab: "${name}"`)
    const views = [...exported].filter((name) => /^[a-z]+View$/.test(name))
    expect(views.length).toBeGreaterThan(4)
    for (const name of views) expect(new RegExp(`\\b${name}\\b`).test(lessons) ? current : retired, name).toContain(name)
  })

  it("odkazy, vzory a buildery existujú", () => {
    const links = [...catalog.matchAll(/\]\(([^)#\s]+)(?:#[^)]*)?\)/g)].map((m) => m[1])
    for (const link of links) expect(existsSync(resolve(dirname(CATALOG), link)), link).toBe(true)
    const examples = [...catalog.matchAll(/`(\d{2}-[\w-]+)`/g)].map((m) => m[1])
    expect(examples.length).toBeGreaterThan(20)
    for (const name of examples) expect(lessonFiles.some((file) => file.endsWith(`/${name}.mdx`)), name).toBe(true)
    for (const [, name] of catalog.matchAll(/`(\w+Scenario|\w+Playground|domOverview|linkedCode|tagAtlas|orderQuestion)`/g)) expect(exported, name).toContain(name)
  })
})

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
    for (const tag of tags) expect(available, tag).toContain(tag)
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
