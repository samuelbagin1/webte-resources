// Načíta TypeScript modul z repozitára: zabalí ho esbuildom do dočasného ESM súboru a importuje.
import { mkdirSync } from "node:fs"
import { join } from "node:path"
import { pathToFileURL } from "node:url"

import { build } from "esbuild"

const CACHE = join(process.cwd(), "node_modules", ".cache", "build-docs")

/** Zabalí `entry` (cesta od koreňa repozitára) a vráti jeho exporty. Balíky z `node_modules` ostávajú externé. */
export async function loadTs(entry) {
  mkdirSync(CACHE, { recursive: true })
  const outfile = join(CACHE, `${entry.replace(/[^\w]+/g, "_")}.mjs`)
  await build({
    entryPoints: [entry],
    outfile,
    bundle: true,
    platform: "node",
    format: "esm",
    packages: "external",
    logLevel: "silent",
  })
  return import(`${pathToFileURL(outfile).href}?t=${Date.now()}`)
}
