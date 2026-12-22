import { readFileSync } from "node:fs"
import { join } from "node:path"

import matter from "gray-matter"

import { parseChapterMeta, parseLessonMeta } from "./schema"
import type { ScannedChapter } from "./scan"
import type { ChapterMeta, LessonMeta } from "./types"

/** Kapitola s overenými údajmi a frontmatterom lekcií. */
export interface LoadedChapter {
  dir: string
  meta: ChapterMeta
  lessons: { file: string; meta: LessonMeta }[]
}

/**
 * Prečíta a overí `_meta.json` a frontmatter lekcií nájdených skenerom.
 * Neplatný súbor zastaví načítanie chybou s cestou.
 */
export function loadContent(root: string, scanned: ScannedChapter[]): LoadedChapter[] {
  return scanned.map((chapter) => ({
    dir: chapter.dir,
    meta: chapter.metaPath
      ? parseChapterMeta(JSON.parse(readFileSync(chapter.metaPath, "utf8")), chapter.metaPath)
      : {},
    lessons: chapter.lessonFiles.map((file) => {
      const path = join(root, chapter.dir, file)
      const { data } = matter(readFileSync(path, "utf8"))
      return { file, meta: parseLessonMeta(data, path) }
    }),
  }))
}
