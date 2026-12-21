// Kontrola obsahu (frontmatter, číslovanie, scenáre, odkazy).
//   node scripts/check-content.mjs [--root content]
// Skončí s kódom 1, ak nájde chybu; upozornenia kód nemenia.
import { resolve } from "node:path"
import { parseArgs } from "node:util"

import { loadTs } from "./docs/load-ts.mjs"

const { values } = parseArgs({ options: { root: { type: "string", default: "content" } } })

const { checkContent } = await loadTs("lib/content/check.ts")
const { errors, warnings, lessons } = await checkContent(resolve(values.root), loadTs)

for (const warning of warnings) console.warn(`  upozornenie: ${warning}`)
if (errors.length) {
  console.error(`content:check zlyhal:\n${errors.map((e) => `  - ${e}`).join("\n")}`)
  process.exit(1)
}
console.log(`content:check v poriadku (lekcií: ${lessons})`)
