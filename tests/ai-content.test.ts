import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"

import matter from "gray-matter"
import { beforeAll, describe, expect, it } from "vitest"

import { lessonTools, type AgentHost } from "@/lib/agent"
import { loadCourse, type Course } from "@/lib/ai/course"
import { linker, renderLlms, renderLlmsFull } from "@/lib/ai/llms"
import { fillBaseUrl, skillReferences } from "@/lib/ai/skill"
import type { LoadModule } from "@/lib/content/check-lesson"
import { checkGlossary, parseGlossary } from "@/lib/content/glossary"
import { findTags } from "@/lib/content/mdx-tags"
import { parseSummary } from "@/lib/content/summary"
import { SITE_URL } from "@/lib/site"
import { parseStepHash } from "@/lib/step/hash"

const root = join(process.cwd(), "content")
const load: LoadModule = (path) => import(/* @vite-ignore */ path)
let course: Course

beforeAll(async () => {
  course = await loadCourse(root, load)
}, 30_000)

const lessons = () => course.chapters.flatMap((c) => c.lessons)

/** Publikované lekcie spočítané priamo zo súborov, nezávisle od `lib/content`. */
const lessonFiles = readdirSync(root, { withFileTypes: true })
  .filter((dir) => dir.isDirectory() && !dir.name.startsWith("_"))
  .flatMap((dir) => readdirSync(join(root, dir.name)).map((name) => join(root, dir.name, name)))
  .filter((path) => path.endsWith(".mdx") && !/\/_[^/]*$/.test(path) && !matter(readFileSync(path, "utf8")).data.draft)

/** Krok s hashom musí existovať v scénach lekcie, na ktorú cesta vedie. */
function expectStepExists(link: string) {
  const [path, hash] = link.split("#")
  const lesson = lessons().find((l) => l.path === path)
  expect(lesson, link).toBeDefined()
  if (!hash) return
  const hits = lesson!.scenes.filter((s) => parseStepHash(hash, s.id, s.steps.length) !== null)
  expect(hits, link).toHaveLength(1)
}

describe("údaje kurzu", () => {
  it("obsahujú všetky lekcie so zhrnutím", () => {
    expect(lessonFiles.length).toBeGreaterThanOrEqual(24)
    expect(lessons()).toHaveLength(lessonFiles.length)
    for (const lesson of lessons()) expect(lesson.summary.length, lesson.path).toBeGreaterThan(0)
  })

  it("každý hash kroku patrí práve jednej scéne svojej lekcie", () => {
    let count = 0
    for (const lesson of lessons()) {
      for (const scene of lesson.scenes) {
        for (const step of scene.steps) {
          expect(step.title).toBeTruthy()
          expectStepExists(`${lesson.path}${step.hash}`)
          count++
        }
      }
    }
    // Poistka, že sa kroky naozaj načítali; nie je to presný počet.
    expect(count).toBeGreaterThan(200)
  })

  it("rozloží záložky úryvkov na samostatné scény v poradí stránky", () => {
    const kopie = lessons().find((l) => l.key === "javascript/kopie")!
    expect(kopie.scenes.map((s) => s.id).slice(0, 3)).toEqual(["a-objekty", "a-plytka", "a-hlboka"])
  })

  it("nájde značky iba mimo blokov kódu a prečíta atribúty", () => {
    const source = '```\n<Scene id="x" />\n```\n<Scene id="a" title="A {b}" scenario={{ n: "}" }} />'
    expect(findTags(source, ["Scene"])).toEqual([
      { name: "Scene", strings: { id: "a", title: "A {b}" }, expressions: { scenario: '{ n: "}" }' } },
    ])
  })

  it("zhrnutie končí pred kvízom", () => {
    expect(parseSummary("## Zhrnutie\n\n- jedna\n- dve\n\n<Quiz />\n- nie")).toEqual(["jedna", "dve"])
  })
})

describe("skill", () => {
  const references = () => skillReferences(course)

  it("je deterministický a zodpovedá súborom v repozitári", async () => {
    const again = skillReferences(await loadCourse(root, load))
    expect(again).toEqual(references())
    for (const [name, text] of Object.entries(references())) {
      expect(readFileSync(`skills/webte-tutor/references/${name}`, "utf8"), name).toBe(text)
      expect(text).toContain("Generované")
    }
  })

  it("má súbor pre každú kapitolu a odkazy na existujúce kroky", () => {
    const names = course.chapters.map((c) => `${c.slug}.md`)
    expect(Object.keys(references())).toEqual(["mapa.md", ...names, "glosar.md"])
    const links = Object.values(references()).join("\n").matchAll(/`(\/[a-z0-9-]+\/[a-z0-9-]+\/[^`]*)`/g)
    for (const [, link] of links) expectStepExists(link)
  })

  it("SKILL.md vymenúva referenciu každej kapitoly", () => {
    const text = readFileSync("skills/webte-tutor/SKILL.md", "utf8")
    for (const { slug } of course.chapters) expect(text, slug).toContain(`(references/${slug}.md)`)
  })

  it("SKILL.md má platný frontmatter a odkazy na súbory", () => {
    const text = readFileSync("skills/webte-tutor/SKILL.md", "utf8")
    const { data } = matter(text)
    expect(data.name).toBe("webte-tutor")
    expect(data.description).toContain(":")
    expect(data.description.length).toBeLessThanOrEqual(1024)
    for (const [, file] of text.matchAll(/\]\((references\/[^)]+)\)/g)) {
      expect(existsSync(`skills/webte-tutor/${file}`), file).toBe(true)
    }
    expect(fillBaseUrl(text, SITE_URL)).toBe(text)
  })

  it("adresu webu vypĺňa na jednom mieste", () => {
    const skill = "a\n<!-- BEGIN:base-url -->\n<!-- END:base-url -->\nb"
    expect(fillBaseUrl(skill, "https://web.example/w/")).toContain("`BASE_URL` = https://web.example/w\n")
    expect(fillBaseUrl(skill, "")).toContain("ešte nemá verejnú adresu")
    expect(() => fillBaseUrl("bez značiek", "")).toThrow()
  })
})

describe("llms.txt", () => {
  it("skladá odkazy z adresy webu alebo basePath", () => {
    expect(linker({ siteUrl: "", basePath: "" })("/css/")).toBe("/css/")
    expect(linker({ siteUrl: "", basePath: "/webte" })("/css/")).toBe("/webte/css/")
    expect(linker({ siteUrl: "https://web.example/webte/", basePath: "/webte" })("/css/")).toBe(
      "https://web.example/webte/css/"
    )
    expect(() => linker({ siteUrl: "https://web.example", basePath: "/webte" })).toThrow()
  })

  it("má tvar llmstxt.org a jeden odkaz na každú lekciu", () => {
    const text = renderLlms(course, linker({ siteUrl: "", basePath: "/w" }))
    const lines = text.split("\n")
    expect(lines[0]).toBe("# WEBTE Interaktívne")
    expect(lines[2].startsWith("> ")).toBe(true)
    // Pred prvým nadpisom sú iba odseky a zoznamy; pod nadpismi iba odkazy s popisom.
    const first = lines.findIndex((l) => l.startsWith("## "))
    expect(lines.slice(1, first).filter((l) => l.startsWith("#"))).toEqual([])
    const items = lines.slice(first).filter((l) => l.startsWith("- "))
    for (const lesson of lessons()) {
      expect(items.filter((l) => l.includes(`](/w${lesson.path}):`)), lesson.path).toHaveLength(1)
    }
    expect(items.length).toBeGreaterThan(lessons().length)
    for (const item of items) expect(item).toMatch(/^- \[.+\]\((\/w\/|https:\/\/github\.com\/)[^)]*\): .+/)
  })

  it("opíše agentovi odkaz na krok, nástroje WebMCP a autorský skill", () => {
    const text = renderLlms(course, linker({ siteUrl: SITE_URL, basePath: "" }))
    const example = new RegExp(`napríklad ${SITE_URL}(/[^ ]+#krok-[a-z0-9-]+?)\\. `).exec(text)
    expect(example).not.toBeNull()
    expectStepExists(example![1])
    for (const tool of lessonTools({} as AgentHost)) expect(text).toContain(`\`${tool.name}\``)
    expect(text).toContain("/blob/main/skills/webte-author/SKILL.md")
  })

  it("plná verzia má všetky odkazy s basePath a existujúcimi krokmi", () => {
    const text = renderLlmsFull(course, linker({ siteUrl: "", basePath: "/w" }))
    const links = [...text.matchAll(/\]\((\/[^)]+)\)|`(\/w\/[^`]+#krok[^`]*)`/g)]
    expect(links.length).toBeGreaterThan(300)
    for (const match of links) {
      const link = match[1] ?? match[2]
      expect(link.startsWith("/w/"), link).toBe(true)
      expectStepExists(link.slice(2))
    }
  })
})

describe("glosár", () => {
  const entry = { term: "DOM", definition: "Strom objektov dokumentu.", lesson: "dom/co-je-dom" }

  it("má 50 až 80 pojmov", () => {
    expect(course.glossary.length).toBeGreaterThanOrEqual(50)
    expect(course.glossary.length).toBeLessThanOrEqual(80)
  })

  it.each([
    [{ ...entry, definition: "Prvá veta. Druhá veta." }],
    [{ ...entry, definition: "Bez bodky na konci" }],
    [{ ...entry, lesson: "/dom/co-je-dom/" }],
    [{ ...entry, step: "a-1" }],
    [{ ...entry, extra: true }],
  ])("odmietne %o", (bad) => {
    expect(() => parseGlossary([bad], "g.json")).toThrow(/g\.json/)
  })

  it("odmietne opakovaný pojem", () => {
    expect(() => parseGlossary([entry, { ...entry, term: "dom" }], "g.json")).toThrow(/opakovať/)
  })

  it("odkazy skutočného glosára existujú", async () => {
    expect(await checkGlossary(root, load)).toEqual([])
  })

  it("hlási neexistujúcu lekciu a krok", async () => {
    const dir = mkdtempSync(join(tmpdir(), "glosar-"))
    try {
      writeFileSync(join(dir, "_glossary.json"), JSON.stringify([entry]))
      expect(await checkGlossary(dir, load)).toEqual([expect.stringContaining("neexistuje")])
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })
})
