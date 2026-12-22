// Generuje public/llms.txt a public/llms-full.txt z content/. Súbory nie sú v gite:
// vznikajú pred `dev` a `build`, takže odkazy zodpovedajú nastaveniu buildu.
//   NEXT_PUBLIC_BASE_PATH  podadresár webu (rovnaký ako pre next build)
//   NEXT_PUBLIC_SITE_URL   verejná adresa vrátane podadresára; prepíše SITE_URL z lib/site.ts
import { mkdirSync, writeFileSync } from "node:fs"
import { resolve } from "node:path"

import { loadTs } from "./docs/load-ts.mjs"

const { SITE_URL } = await loadTs("lib/site.ts")
const { loadCourse } = await loadTs("lib/ai/course.ts")
const { linker, renderLlms, renderLlmsFull } = await loadTs("lib/ai/llms.ts")

const url = linker({
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL ?? SITE_URL,
  basePath: process.env.NEXT_PUBLIC_BASE_PATH ?? "",
})
const course = await loadCourse(resolve("content"), loadTs)

mkdirSync("public", { recursive: true })
writeFileSync("public/llms.txt", renderLlms(course, url))
writeFileSync("public/llms-full.txt", renderLlmsFull(course, url))
console.log("llms: zapísané public/llms.txt a public/llms-full.txt")
