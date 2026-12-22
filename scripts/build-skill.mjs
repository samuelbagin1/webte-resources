// Generuje skills/webte-tutor/references/ z content/ a vypĺňa adresu webu v SKILL.md.
//   node scripts/build-skill.mjs   zapíše súbory (to isté robí `npm run docs`)
// Aktuálnosť kontroluje `npm run docs:check`.
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs"
import { dirname, join, resolve } from "node:path"
import { pathToFileURL } from "node:url"

import { loadTs } from "./docs/load-ts.mjs"

const { SKILL_NAME, SITE_URL } = await loadTs("lib/site.ts")
const ROOT = `skills/${SKILL_NAME}`
const REFERENCES = `${ROOT}/references`

/** Cieľový obsah súborov skillu: cesta → text. */
export async function skillFiles() {
  const { loadCourse } = await loadTs("lib/ai/course.ts")
  const { skillReferences, fillBaseUrl } = await loadTs("lib/ai/skill.ts")
  const references = skillReferences(await loadCourse(resolve("content"), loadTs))
  const skill = `${ROOT}/SKILL.md`
  return {
    [skill]: fillBaseUrl(readFileSync(skill, "utf8"), SITE_URL),
    ...Object.fromEntries(Object.entries(references).map(([name, text]) => [`${REFERENCES}/${name}`, text])),
  }
}

/** Referenčné súbory, ktoré generátor už nevytvára (napr. po zrušení kapitoly). */
export function orphanedReferences(files) {
  if (!existsSync(REFERENCES)) return []
  return readdirSync(REFERENCES)
    .map((name) => join(REFERENCES, name))
    .filter((path) => !(path in files))
}

/** Zapíše súbory skillu a zmaže osirotené; vráti zmenené cesty. */
export function writeSkill(files) {
  const changed = Object.entries(files).filter(([path, text]) => !existsSync(path) || readFileSync(path, "utf8") !== text)
  for (const [path, text] of changed) {
    mkdirSync(dirname(path), { recursive: true })
    writeFileSync(path, text)
  }
  const orphans = orphanedReferences(files)
  for (const path of orphans) rmSync(path, { recursive: true })
  return [...changed.map(([path]) => path), ...orphans]
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const changed = writeSkill(await skillFiles())
  console.log(changed.length ? `skill: zmenené ${changed.join(", ")}` : "skill: bez zmien")
}
