// Rozpočet JavaScriptu prvého načítania nad exportom `out/` (najprv `npm run build`).
// Ráta skripty z HTML stránky a `preload` lenivých častí, komprimované gzipom.
// Použitie: npm run budget
import { readFileSync } from "node:fs"
import { join } from "node:path"
import { gzipSync } from "node:zlib"

// Limity sú o málo nad dosiahnutými hodnotami (docs/testovanie.md).
const BUDGETS = [
  { page: "index.html", limitKiB: 280 },
  { page: "css/tabulka/index.html", limitKiB: 400 },
]

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? ""

/** Adresy skriptov, ktoré stránka stiahne hneď pri načítaní (bez `nomodule`). */
function scriptsOf(html) {
  const tags = html.match(/<(script|link)\b[^>]*>/g) ?? []
  const urls = tags.flatMap((tag) => {
    if (/\snomodule/i.test(tag)) return []
    const script = tag.startsWith("<script")
    if (!script && !/\sas="script"/.test(tag)) return []
    const url = tag.match(script ? /\ssrc="([^"]+\.js)"/ : /\shref="([^"]+\.js)"/)
    return url ? [url[1]] : []
  })
  return [...new Set(urls)]
}

let failed = false
for (const { page, limitKiB } of BUDGETS) {
  const html = readFileSync(join("out", page), "utf8")
  const scripts = scriptsOf(html)
  const bytes = scripts.reduce((sum, url) => sum + gzipSync(readFileSync(join("out", url.slice(basePath.length)))).length, 0)
  const kib = bytes / 1024
  const ok = scripts.length > 0 && kib <= limitKiB
  failed ||= !ok
  console.log(`rozpočet: ${page}: ${kib.toFixed(1)} KiB gzip z ${limitKiB} KiB (${scripts.length} skriptov)${ok ? "" : " PREKROČENÝ"}`)
}
process.exit(failed ? 1 : 0)
