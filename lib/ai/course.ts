/** Údaje kurzu pre generátory skillu a `llms.txt`: z rovnakého stromu obsahu ako web. */

import { readFileSync } from "node:fs"
import { join } from "node:path"

import type { LoadModule } from "../content/check-lesson"
import { loadGlossary, type GlossaryEntry } from "../content/glossary"
import { loadContent } from "../content/load"
import { lessonHref } from "../content/nav"
import { scanContent } from "../content/scan"
import { lessonScenes, type SceneInfo } from "../content/scenes"
import { parseSummary } from "../content/summary"
import { buildTree } from "../content/tree"
import type { Chapter, Lesson } from "../content/types"

/** Lekcia tak, ako ju dostane asistent. */
export interface CourseLesson {
  /** `kapitola/lekcia`, kľúč z glosára. */
  key: string
  /** Cesta na webe, napr. `/css/box-model/`. */
  path: string
  title: string
  description: string
  tags: string[]
  lectures: number[]
  summary: string[]
  scenes: SceneInfo[]
}

/** Kapitola s lekciami. */
export interface CourseChapter {
  slug: string
  order: number
  title: string
  description: string
  lessons: CourseLesson[]
}

/** Celý kurz: kapitoly v poradí obsahu a glosár podľa abecedy. */
export interface Course {
  chapters: CourseChapter[]
  glossary: GlossaryEntry[]
}

async function courseLesson(root: string, lesson: Lesson, load: LoadModule): Promise<CourseLesson> {
  const file = join(root, lesson.dir, lesson.file)
  return {
    key: `${lesson.chapterSlug}/${lesson.slug}`,
    path: lessonHref(lesson.chapterSlug, lesson.slug),
    title: lesson.title,
    description: lesson.description,
    tags: lesson.tags ?? [],
    lectures: lesson.lecture ?? [],
    summary: parseSummary(readFileSync(file, "utf8")),
    scenes: await lessonScenes(file, load),
  }
}

async function courseChapter(root: string, chapter: Chapter, load: LoadModule): Promise<CourseChapter> {
  const lessons: CourseLesson[] = []
  for (const lesson of chapter.lessons) lessons.push(await courseLesson(root, lesson, load))
  const { slug, order, title, description = "" } = chapter
  return { slug, order, title, description, lessons }
}

/** Načíta kurz z `root` bez konceptov, rovnako ako produkčný build. */
export async function loadCourse(root: string, load: LoadModule): Promise<Course> {
  const chapters: CourseChapter[] = []
  for (const chapter of buildTree(loadContent(root, scanContent(root)), false)) {
    chapters.push(await courseChapter(root, chapter, load))
  }
  return { chapters, glossary: loadGlossary(root) }
}
