export type Level = "zaklad" | "stredne" | "pokrocile"

export interface LessonMeta {
  title: string
  description: string
  lecture?: number[]
  slides?: string
  icon?: string
  tags?: string[]
  minutes?: number
  level?: Level
  draft?: boolean
}

export interface ChapterMeta {
  title?: string
  icon?: string
  description?: string
  color?: string
}

export interface Lesson extends LessonMeta {
  /** Slug z názvu súboru, napr. `tabulka`. */
  slug: string
  order: number
  chapterSlug: string
  /** Priečinok kapitoly v `content/`, napr. `02-css`. */
  dir: string
  /** Názov súboru lekcie, napr. `07-tabulka.mdx`. */
  file: string
}

export interface Chapter {
  slug: string
  order: number
  dir: string
  title: string
  icon?: string
  description?: string
  color?: string
  lessons: Lesson[]
}
