// Načíta TypeScript modul z repozitára: zabalí ho esbuildom do dočasného ESM súboru a importuje.
import { mkdirSync, rmSync } from "node:fs"
import { basename, join } from "node:path"
import { pathToFileURL } from "node:url"

import { build } from "esbuild"

const CACHE = join(process.cwd(), "node_modules", ".cache", "build-docs")
let count = 0

/** Zabalí `entry` (cesta od koreňa repozitára) a vráti jeho exporty. Balíky z `node_modules` ostávajú externé. */
export async function loadTs(entry) {
  mkdirSync(CACHE, { recursive: true })
  // Unikátny názov: skripty môžu bežať súbežne (testy).
  const outfile = join(CACHE, `${basename(entry).replace(/[^\w]+/g, "_")}.${process.pid}.${++count}.mjs`)
  await build({
    entryPoints: [entry],
    outfile,
    bundle: true,
    platform: "node",
    format: "esm",
    packages: "external",
    // Alias `@/` platí aj pre vstup mimo repozitára (content:check s `--root`).
    tsconfig: "tsconfig.json",
    logLevel: "silent",
  })
  try {
    return await import(pathToFileURL(outfile).href)
  } finally {
    rmSync(outfile, { force: true })
  }
}
