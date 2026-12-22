/** Kontrola obsahu pre `npm run content:check`. */

import { readdirSync } from "node:fs"
import { basename, dirname, join } from "node:path"

import { checkMdx, checkSteps, type Findings, type LoadModule } from "./check-lesson"
import { checkTree } from "./check-tree"

/** Skontroluje štruktúru, frontmatter, lekcie a scenáre v `root`. */
export async function checkContent(
  root: string,
  load: LoadModule
): Promise<Findings & { lessons: number }> {
  const tree = checkTree(root)
  const out: Findings = { errors: [...tree.errors], warnings: [] }
  for (const lesson of tree.lessons) {
    out.errors.push(...checkMdx(lesson))
    const directory = dirname(lesson)
    const prefix = basename(lesson, ".mdx") + "."
    const sources = readdirSync(directory).filter((file) => file.startsWith(prefix) && file.endsWith(".steps.ts"))
    for (const source of sources) await checkSteps(join(directory, source), load, out)
  }
  return { ...out, lessons: tree.lessons.length }
}
