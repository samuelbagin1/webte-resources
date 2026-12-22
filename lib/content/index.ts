import { join } from "node:path"

import { loadGlossary, type GlossaryEntry } from "./glossary"
import { loadContent } from "./load"
import { scanContent } from "./scan"
import { buildTree } from "./tree"
import type { Chapter, Lesson } from "./types"

export type { Chapter, Lesson } from "./types"

const CONTENT_ROOT = join(process.cwd(), "content")

/**
 * Vráti strom kapitol a lekcií z `content/`. Číta disk pri každom volaní,
 * takže dev server zachytí nové súbory. Koncepty (`draft`) sú iba mimo produkcie.
 */
export function getContentTree(): Chapter[] {
  const loaded = loadContent(CONTENT_ROOT, scanContent(CONTENT_ROOT))
  return buildTree(loaded, process.env.NODE_ENV !== "production")
}

/** Pojmy glosára v slovenskom abecednom poradí. */
export function getGlossary(): GlossaryEntry[] {
  return loadGlossary(CONTENT_ROOT)
}

/** Vráti všetky lekcie zo všetkých kapitol v poradí obsahu. */
export function listLessons(): Lesson[] {
  return getContentTree().flatMap((c) => c.lessons)
}

/** Nájde kapitolu podľa slugu alebo `undefined`. */
export function getChapter(chapterSlug: string): Chapter | undefined {
  return getContentTree().find((c) => c.slug === chapterSlug)
}

/** Nájde lekciu podľa slugu kapitoly a lekcie alebo `undefined`. */
export function getLesson(chapterSlug: string, lessonSlug: string): Lesson | undefined {
  return getChapter(chapterSlug)?.lessons.find((l) => l.slug === lessonSlug)
}
