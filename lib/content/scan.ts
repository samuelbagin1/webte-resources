import { readdirSync } from "node:fs"
import { join } from "node:path"

import { parseName } from "./slug"

/** Súbory jednej kapitoly nájdené na disku. */
export interface ScannedChapter {
  dir: string
  /** Cesta k `_meta.json`, ak existuje. */
  metaPath: string | null
  /** Názvy súborov lekcií (`NN-slug.mdx`). */
  lessonFiles: string[]
}

/**
 * Nájde priečinky kapitol a súbory lekcií v `root`. Ignoruje položky
 * začínajúce `_` (okrem `_meta.json`) a pomocné súbory iné než `.mdx`.
 */
export function scanContent(root: string): ScannedChapter[] {
  const dirs = readdirSync(root, { withFileTypes: true })
    .filter((e) => e.isDirectory() && !e.name.startsWith("_") && parseName(e.name))
    .map((e) => e.name)

  return dirs.map((dir) => {
    const names = readdirSync(join(root, dir))
    return {
      dir,
      metaPath: names.includes("_meta.json") ? join(root, dir, "_meta.json") : null,
      lessonFiles: names.filter((n) => n.endsWith(".mdx") && !n.startsWith("_") && parseName(n)),
    }
  })
}
