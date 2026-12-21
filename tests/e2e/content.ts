import { existsSync } from "node:fs"
import { join } from "node:path"

/**
 * Zoznam lekcií pre E2E zo stromu obsahu (`lib/content`), rovnako ako pri buildu
 * (produkčný režim, bez konceptov). Každá lekcia musí existovať v `out/`,
 * inak je build zastaraný a test to povie nahlas.
 */
export type LessonTarget = { chapter: string; lesson: string; path: string; title: string }

export async function lessonTargets(): Promise<LessonTarget[]> {
  const previous = process.env.NODE_ENV
  // `getContentTree` skrýva koncepty iba v produkcii; build ich takisto nevytvoril.
  ;(process.env as Record<string, string>).NODE_ENV = "production"
  try {
    const { listLessons } = await import("../../lib/content")
    return listLessons().map((l) => ({
      chapter: l.chapterSlug,
      lesson: l.slug,
      title: l.title,
      path: `/${l.chapterSlug}/${l.slug}/`,
    }))
  } finally {
    ;(process.env as Record<string, string | undefined>).NODE_ENV = previous
  }
}

/** Hlási, či export `out/` obsahuje stránku pre danú cestu. */
export function builtPageExists(path: string): boolean {
  return existsSync(join(process.cwd(), "out", path, "index.html"))
}
