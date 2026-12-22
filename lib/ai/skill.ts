/** Referenčné súbory skillu `webte-tutor` z údajov kurzu. */

import type { Course, CourseChapter, CourseLesson } from "./course"

const NOTICE =
  "<!-- Generované príkazom `npm run docs` z content/ (scripts/build-skill.mjs). Neupravuj ručne. -->"

const BEGIN = "<!-- BEGIN:base-url -->"
const END = "<!-- END:base-url -->"

const document = (lines: string[]) => `${[NOTICE, "", ...lines].join("\n").trimEnd()}\n`

function renderMap({ chapters }: Course): string {
  const lines = ["# Mapa lekcií", "", "Cesty sa pripájajú za `BASE_URL` zo `SKILL.md`.", ""]
  for (const chapter of chapters) {
    lines.push(`## ${chapter.order}. ${chapter.title} ([${chapter.slug}.md](${chapter.slug}.md))`, "")
    if (chapter.description) lines.push(chapter.description, "")
    for (const lesson of chapter.lessons) {
      const lectures = lesson.lectures.length ? ` · prednáška ${lesson.lectures.join(", ")}` : ""
      lines.push(
        `- **${lesson.title}** \`${lesson.path}\`: ${lesson.description}`,
        `  Tagy: ${lesson.tags.join(", ") || "žiadne"}${lectures}`
      )
    }
    lines.push("")
  }
  return document(lines)
}

/** Názov kroku bez vlastného čísla („2. Posun“), ktoré by sa v zozname zopakovalo. */
const unnumbered = (title: string, n: number) =>
  title.startsWith(`${n}. `) ? title.slice(`${n}. `.length) : title

/** Scény lekcie: každý krok s číslom, názvom a hashom. */
export function sceneLines(lesson: CourseLesson): string[] {
  return lesson.scenes.flatMap((scene) => [
    "",
    `#### ${scene.title}`,
    "",
    ...scene.steps.map((step) => `${step.n}. ${unnumbered(step.title, step.n)} \`${lesson.path}${step.hash}\``),
  ])
}

function renderLesson(lesson: CourseLesson, course: Course): string[] {
  const terms = course.glossary.filter((e) => e.lesson === lesson.key).map((e) => e.term)
  return [
    `## ${lesson.title}`,
    "",
    `- Cesta: \`${lesson.path}\``,
    `- Popis: ${lesson.description}`,
    `- Tagy: ${lesson.tags.join(", ") || "žiadne"}`,
    ...(terms.length ? [`- Pojmy (glosar.md): ${terms.join(", ")}`] : []),
    "",
    "### Zhrnutie",
    "",
    ...lesson.summary.map((point) => `- ${point}`),
    ...(lesson.scenes.length ? ["", "### Scény a kroky", ...sceneLines(lesson)] : []),
    "",
  ]
}

function renderChapter(chapter: CourseChapter, course: Course): string {
  return document([
    `# ${chapter.title}`,
    "",
    ...chapter.lessons.flatMap((lesson) => renderLesson(lesson, course)),
  ])
}

function renderGlossary({ glossary, chapters }: Course): string {
  const paths = new Map(chapters.flatMap((c) => c.lessons).map((l) => [l.key, l.path]))
  return document([
    "# Glosár",
    "",
    ...glossary.map(
      (e) => `- **${e.term}**: ${e.definition} \`${paths.get(e.lesson)}${e.step ?? ""}\``
    ),
  ])
}

/** Súbory `references/`: názov súboru → obsah. */
export function skillReferences(course: Course): Record<string, string> {
  const chapters = course.chapters.map((c) => [`${c.slug}.md`, renderChapter(c, course)])
  return {
    "mapa.md": renderMap(course),
    ...Object.fromEntries(chapters),
    "glosar.md": renderGlossary(course),
  }
}

/** Text o adrese webu; prázdna `siteUrl` znamená, že web ešte nie je nasadený. */
function baseUrlText(siteUrl: string): string {
  return siteUrl
    ? `\`BASE_URL\` = ${siteUrl}\n\nÚplný odkaz je \`BASE_URL\` a cesta, napríklad ${siteUrl}/css/box-model/#krok-a-3.`
    : "`BASE_URL`: web ešte nemá verejnú adresu. Uveď iba cestu (napríklad `/css/box-model/#krok-a-3`) a povedz študentovi, že ju má pripojiť za adresu, na ktorej má web otvorený. Adresu si nevymýšľaj."
}

/** Prepíše v `SKILL.md` blok s adresou webu; ostatný ručne písaný text nechá. */
export function fillBaseUrl(skill: string, siteUrl: string): string {
  const start = skill.indexOf(BEGIN)
  const end = skill.indexOf(END)
  if (start < 0 || end < start) throw new Error(`SKILL.md: chýbajú značky ${BEGIN} a ${END}`)
  const block = `${BEGIN}\n<!-- Vypĺňa \`npm run docs\` z SITE_URL v lib/site.ts. -->\n${baseUrlText(siteUrl.replace(/\/+$/, ""))}\n`
  return `${skill.slice(0, start)}${block}${skill.slice(end)}`
}
