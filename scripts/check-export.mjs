// Kontrola odkazov v `out/` (najprv `npm run build`).
// Použitie: npm run export:check  (s rovnakým NEXT_PUBLIC_BASE_PATH ako pri builde)
import { checkExport } from "./export/check-export.mjs"

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? ""
const { files, urls, errors } = checkExport("out", basePath)

console.log(`export: ${files} súborov, ${urls} adries, podadresár „${basePath || "/"}“`)
if (!urls || errors.length) {
  console.error(`export:check zlyhal:\n${errors.slice(0, 50).map((e) => `  - ${e}`).join("\n")}`)
  console.error(`Chýb spolu: ${errors.length}`)
  process.exit(1)
}
console.log("export:check v poriadku")
