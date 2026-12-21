/** Kontrola obsahu pre `npm run content:check`. */

import { existsSync } from "node:fs"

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
    const steps = lesson.replace(/\.mdx$/, ".steps.ts")
    if (existsSync(steps)) await checkSteps(steps, load, out)
  }
  return { ...out, lessons: tree.lessons.length }
}
