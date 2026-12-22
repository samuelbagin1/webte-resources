/** Úvod a sekcie `llms.txt` pre agenta, ktorý web vidí prvýkrát. */

import { lessonTools, type AgentHost } from "../agent"
import { SKILL_NAME } from "../site"
import type { Course } from "./course"
import { REPOSITORY_URL } from "./install"

type Url = (path: string) => string

/** Mená a popisy nástrojov z kódu, ktorý ich registruje; stránka sa pritom nevolá. */
const webMcpTools = () =>
  lessonTools({} as AgentHost).map((tool) => `- \`${tool.name}\`: ${tool.description}`)

/** Skutočný odkaz na krok: druhý krok prvej scény v kurze. */
function stepExample(course: Course, url: Url): string {
  const lesson = course.chapters.flatMap((c) => c.lessons).find((l) => l.scenes.length)
  const step = lesson?.scenes[0].steps[1]
  return step ? `, napríklad ${url(`${lesson.path}${step.hash}`)}` : ""
}

/** Odseky a zoznamy medzi citátom a prvým nadpisom; nadpisy sem formát llms.txt nedovoľuje. */
export function guideLines(course: Course, url: Url): string[] {
  return [
    "Statický web bez servera, účtov a API. Kapitoly obsahujú lekcie. Lekcia má text, krokované scény (kód a jeho účinok), zhrnutie a kvíz.",
    "",
    `- Adresa lekcie: ${url("/<kapitola>/<lekcia>/")}`,
    `- Odkaz na krok: adresa lekcie a \`#krok-<scéna>-<n>\`, kde \`n\` sa čísluje od 1${stepExample(course, url)}. Odkazy neskladaj z hlavy, všetky sú v llms-full.txt.`,
    "- Strojovo čitateľné sú iba llms.txt a llms-full.txt (zhrnutia, názvy krokov s odkazmi, glosár). Kód a vysvetlenie kroku v nich nie sú; ukáže ich stránka lekcie.",
    "",
    "Nástroje WebMCP zaregistruje stránka iba v prehliadači s `document.modelContext`:",
    "",
    ...webMcpTools(),
    "",
    "Hranice:",
    "",
    "- Nástroje nepíšu do polí, nespúšťajú ukážky a neodpovedajú na predpovede a kvízy. Kým krok čaká na predpoveď, jeho zmeny a vysvetlenie sa agentovi neposielajú.",
    "- Postup študenta je iba v úložisku jeho prehliadača. Z webu ani zo súborov sa nedá zistiť.",
    "- Prepínač „Testovanie“ v hornej lište lekcie skryje kvízy „Over sa“. Chýbajúci kvíz preto neznamená, že ho lekcia nemá.",
    "- Lekcie nie sú oficiálne materiály predmetu.",
  ]
}

/** Sekcie za zoznamom lekcií: pre agenta študenta a pre autora obsahu. */
export function linkSections(url: Url): string[] {
  const source = (path: string) => `${REPOSITORY_URL}/blob/main/${path}`
  return [
    "## Ďalšie",
    "",
    `- [Plné zhrnutia lekcií](${url("/llms-full.txt")}): zhrnutia, kroky scén s odkazmi a glosár`,
    `- [Glosár](${url("/glosar/")}): pojmy s definíciou a odkazom na lekciu`,
    `- [Pre AI asistentov](${url("/pre-ai-asistentov/")}): inštalácia skillu a nástroje WebMCP`,
    `- [Skill ${SKILL_NAME}](${source(`skills/${SKILL_NAME}/SKILL.md`)}): ako látku vysvetľovať študentovi`,
    "",
    "## Pre autorov obsahu",
    "",
    `- [Skill webte-author](${source("skills/webte-author/SKILL.md")}): postup, ako pridať tému, lekciu, scénu alebo vizualizér`,
    `- [AGENTS.md](${source("AGENTS.md")}): pravidlá repozitára a zoznam dokumentácie`,
    `- [Ako napísať lekciu](${source("docs/obsah.md")}): frontmatter, scény a hotová lekcia`,
  ]
}
