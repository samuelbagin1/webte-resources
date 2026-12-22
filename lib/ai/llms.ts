/** `llms.txt` (formát llmstxt.org) a `llms-full.txt` z údajov kurzu. */

import type { Course, CourseLesson } from "./course"
import { sceneLines } from "./skill"

const NOTICE = "Súbor generuje `npm run llms` (scripts/build-llms.mjs) z obsahu lekcií. Neupravuj ho ručne."

const SUMMARY =
  "Interaktívne lekcie z webových technológií v slovenčine: HTML, CSS, DOM, JavaScript a grafika. Každá lekcia ukazuje krok po kroku, čo robí kód a ako mení stránku."

/** Adresy odkazov: verejná adresa webu, alebo iba podadresár, kým adresa nie je známa. */
export interface LinkOptions {
  siteUrl: string
  basePath: string
}

/** Vráti funkciu, ktorá z cesty webu urobí odkaz s adresou a `basePath`. */
export function linker({ siteUrl, basePath }: LinkOptions) {
  const site = siteUrl.replace(/\/+$/, "")
  const base = basePath.replace(/\/+$/, "")
  if (site && base && !site.endsWith(base)) {
    throw new Error(`Adresa webu „${site}“ sa nekončí podadresárom „${base}“.`)
  }
  return (path: string) => `${site || base}${path}`
}

const escape = (text: string) => text.replace(/[[\]]/g, "\\$&")

const lessonLink = (lesson: CourseLesson, url: (path: string) => string) =>
  `[${escape(lesson.title)}](${url(lesson.path)})`

/** Stručný zoznam lekcií s odkazom a jednou vetou. */
export function renderLlms(course: Course, url: (path: string) => string): string {
  const lines = ["# WEBTE Interaktívne", "", `> ${SUMMARY}`, "", NOTICE, ""]
  for (const chapter of course.chapters) {
    lines.push(`## ${chapter.title}`, "")
    for (const lesson of chapter.lessons) {
      lines.push(`- ${lessonLink(lesson, url)}: ${lesson.description}`)
    }
    lines.push("")
  }
  lines.push(
    "## Ďalšie",
    "",
    `- [Plné zhrnutia lekcií](${url("/llms-full.txt")}): zhrnutia, kroky scén a glosár`,
    `- [Pre AI asistentov](${url("/pre-ai-asistentov/")}): skill webte-tutor a nástroje WebMCP`
  )
  return `${lines.join("\n")}\n`
}

function fullLesson(lesson: CourseLesson, url: (path: string) => string): string[] {
  const linked = { ...lesson, path: url(lesson.path) }
  return [
    `### ${lessonLink(lesson, url)}`,
    "",
    lesson.description,
    `Tagy: ${lesson.tags.join(", ") || "žiadne"}`,
    "",
    ...lesson.summary.map((point) => `- ${point}`),
    ...sceneLines(linked),
    "",
  ]
}

/** Všetky zhrnutia, kroky scén a glosár v jednom súbore. */
export function renderLlmsFull(course: Course, url: (path: string) => string): string {
  const lines = ["# WEBTE Interaktívne", "", `> ${SUMMARY}`, "", NOTICE, ""]
  for (const chapter of course.chapters) {
    lines.push(`## ${chapter.title}`, "", ...chapter.lessons.flatMap((l) => fullLesson(l, url)))
  }
  const paths = new Map(course.chapters.flatMap((c) => c.lessons).map((l) => [l.key, l.path]))
  lines.push("## Glosár", "")
  for (const entry of course.glossary) {
    const target = url(`${paths.get(entry.lesson)}${entry.step ?? ""}`)
    lines.push(`- [${escape(entry.term)}](${target}): ${entry.definition}`)
  }
  return `${lines.join("\n")}\n`
}
