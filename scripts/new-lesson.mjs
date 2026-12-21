// Nová lekcia zo šablóny:
//   npm run new -- css 11-animacie "Animácie"
//   npm run new -- css flex-wrap "Flex wrap"      (číslo sa doplní)
import { parseArgs } from "node:util"

import { scaffoldLesson } from "./content/scaffold.mjs"

const { values, positionals } = parseArgs({
  options: { root: { type: "string", default: "content" } },
  allowPositionals: true,
})
const [chapter, name, title, ...rest] = positionals

if (!chapter || !name || !title?.trim() || rest.length) {
  console.error('Použitie: npm run new -- <kapitola> <[NN-]slug> "Názov lekcie"')
  process.exit(1)
}
try {
  const files = await scaffoldLesson({ root: values.root, chapter, name, title: title.trim() })
  console.log(`Vytvorené:\n${files.map((f) => `  ${f}`).join("\n")}`)
  console.log("Doplň popisy označené TODO a spusti `npm run content:check`.")
} catch (error) {
  console.error(error.message)
  process.exit(1)
}
