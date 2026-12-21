import type { LoadedChapter } from "./load"
import { parseName } from "./slug"
import type { Chapter, Lesson } from "./types"

function titleFromSlug(slug: string): string {
  return slug.charAt(0).toUpperCase() + slug.slice(1).replace(/-/g, " ")
}

/**
 * Poskladá zoradený strom kapitol a lekcií z načítaných dát.
 * Lekcie s `draft: true` vynechá, ak je `includeDrafts` nepravda.
 */
export function buildTree(loaded: LoadedChapter[], includeDrafts: boolean): Chapter[] {
  const chapters = loaded.map((c): Chapter => {
    const { order, slug } = parseName(c.dir)!
    const lessons = c.lessons
      .filter((l) => includeDrafts || !l.meta.draft)
      .map((l): Lesson => {
        const parsed = parseName(l.file)!
        return { ...l.meta, slug: parsed.slug, order: parsed.order, chapterSlug: slug, dir: c.dir, file: l.file }
      })
      .sort((a, b) => a.order - b.order)
    return { ...c.meta, title: c.meta.title ?? titleFromSlug(slug), slug, order, dir: c.dir, lessons }
  })
  return chapters.sort((a, b) => a.order - b.order)
}
