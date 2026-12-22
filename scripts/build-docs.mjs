// Generuje časti docs/ a súbory skillu z kódu a obsahu a kontroluje ich aktuálnosť.
//   node scripts/build-docs.mjs          zapíše generované súbory
//   node scripts/build-docs.mjs --check  nič nezapisuje; skončí s kódom 1, ak sa súbory líšia
//                                        alebo ak nejaký relatívny odkaz v docs vedie nikam
import { existsSync, readFileSync, writeFileSync } from "node:fs"

import { checkLinks } from "./docs/check-links.mjs"
import { buildProtocolDoc } from "./docs/protocol-doc.mjs"
import { buildUsageSection, injectUsage } from "./docs/usage-doc.mjs"
import { orphanedReferences, skillFiles, writeSkill } from "./build-skill.mjs"

const PROTOCOL = "docs/sandbox-protokol.md"
const VISUALIZERS = "docs/vizualizery.md"
const check = process.argv.includes("--check")

const read = (path) => (existsSync(path) ? readFileSync(path, "utf8") : "")

/** Cieľový obsah generovaných súborov: cesta → text. */
async function generate() {
  return {
    [PROTOCOL]: await buildProtocolDoc(),
    [VISUALIZERS]: injectUsage(read(VISUALIZERS), await buildUsageSection()),
  }
}

const skill = await skillFiles()
const targets = { ...(await generate()), ...skill }
const stale = Object.entries(targets).filter(([path, text]) => read(path) !== text)

if (!check) {
  for (const [path, text] of stale) if (!(path in skill)) writeFileSync(path, text)
  const written = new Set([...stale.map(([p]) => p), ...writeSkill(skill)])
  console.log(written.size ? `docs: zapísané ${[...written].join(", ")}` : "docs: bez zmien")
  process.exit(0)
}

const problems = [
  ...stale.map(([path]) => `${path} nie je aktuálny. Spusti \`npm run docs\` a pridaj zmenu do commitu.`),
  ...orphanedReferences(skill).map((path) => `${path} sa už negeneruje. Spusti \`npm run docs\`.`),
  ...checkLinks(),
]
if (problems.length) {
  console.error(`docs:check zlyhal:\n${problems.map((p) => `  - ${p}`).join("\n")}`)
  process.exit(1)
}
console.log("docs:check v poriadku")
