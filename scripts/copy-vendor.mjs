// Skopíruje prehliadačový build Tailwindu do public/vendor/, aby sandbox fungoval offline.
import { copyFileSync, mkdirSync } from "node:fs"
import { createRequire } from "node:module"
import { dirname, join } from "node:path"

const require = createRequire(import.meta.url)
const src = join(dirname(require.resolve("@tailwindcss/browser/package.json")), "dist", "index.global.js")
const outDir = join(process.cwd(), "public", "vendor")

mkdirSync(outDir, { recursive: true })
copyFileSync(src, join(outDir, "tailwind-browser.js"))
console.log("vendor: tailwind-browser.js skopírovaný")
