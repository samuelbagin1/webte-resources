/** Náročnosť lekcie vo frontmatteri. */
export type Level = "zaklad" | "stredne" | "pokrocile"

/** Údaje z frontmatteru lekcie. */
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

/** Údaje z `_meta.json` kapitoly. */
export interface ChapterMeta {
  title?: string
  icon?: string
  description?: string
  color?: string
}

/** Lekcia v strome obsahu. */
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

/** Kapitola v strome obsahu so zoradenými lekciami. */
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
