import type { Chapter, Lesson } from "./types"

/** Odkaz na lekciu s kapitolou, ktorej patrí. */
export interface LessonRef {
  chapterSlug: string
  slug: string
  title: string
}

/** Lekcia v zozname pre vyhľadávanie. */
export interface SearchItem extends LessonRef {
  chapterTitle: string
  description: string
  tags: string[]
}

/** Zjednodušená kapitola pre navigáciu (bez zbytočných polí, bezpečná na prenos do klienta). */
export interface NavChapter {
  slug: string
  order: number
  title: string
  icon?: string
  lessons: { slug: string; title: string }[]
}

/** Cesta k lekcii (s koncovým lomítkom, ako vyžaduje `trailingSlash`). */
export function lessonHref(chapterSlug: string, lessonSlug: string): string {
  return `/${chapterSlug}/${lessonSlug}/`
}

/** Cesta ku kapitole. */
export function chapterHref(chapterSlug: string): string {
  return `/${chapterSlug}/`
}

/** Zredukuje strom kapitol na dáta potrebné pre bočný panel. */
export function toNavChapters(chapters: Chapter[]): NavChapter[] {
  return chapters.map((c) => ({
    slug: c.slug,
    order: c.order,
    title: c.title,
    icon: c.icon,
    lessons: c.lessons.map((l) => ({ slug: l.slug, title: l.title })),
  }))
}

/** Pripraví zoznam lekcií pre vyhľadávanie. */
export function toSearchItems(chapters: Chapter[]): SearchItem[] {
  return chapters.flatMap((c) =>
    c.lessons.map((l: Lesson) => ({
      chapterSlug: c.slug,
      chapterTitle: c.title,
      slug: l.slug,
      title: l.title,
      description: l.description,
      tags: l.tags ?? [],
    })),
  )
}

/** Predošlá a nasledujúca lekcia v poradí obsahu (aj cez hranice kapitol). */
export interface Adjacent<T> {
  prev?: T
  next?: T
}

/**
 * Nájde susedné lekcie v ploskom zozname v poradí obsahu.
 * Ak lekcia v zozname nie je, vráti prázdny objekt.
 */
export function getAdjacent<T extends LessonRef>(
  lessons: T[],
  chapterSlug: string,
  lessonSlug: string,
): Adjacent<T> {
  const i = lessons.findIndex((l) => l.chapterSlug === chapterSlug && l.slug === lessonSlug)
  if (i < 0) return {}
  return { prev: lessons[i - 1], next: lessons[i + 1] }
}

/** Odstráni diakritiku a zmenší písmená, aby sa dalo hľadať bez ohľadu na ne. */
function normalize(text: string): string {
  return text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase()
}

/**
 * Vyhľadá lekcie, ktorých názov, popis, tagy alebo názov kapitoly obsahujú
 * všetky slová dotazu (bez diakritiky). Prázdny dotaz vráti všetky lekcie.
 */
export function searchLessons(items: SearchItem[], query: string): SearchItem[] {
  const words = normalize(query).split(/\s+/).filter(Boolean)
  if (words.length === 0) return items
  return items.filter((item) => {
    const haystack = normalize(
      [item.title, item.description, item.chapterTitle, ...item.tags].join(" "),
    )
    return words.every((w) => haystack.includes(w))
  })
}

/** Rozpozná, na akej stránke sme, podľa cesty. */
export type RouteInfo =
  | { kind: "home" }
  | { kind: "chapter"; chapter: string }
  | { kind: "lesson"; chapter: string; lesson: string }

/** Rozloží URL cestu (napr. `/css/tabulka/`) na typ stránky a slugy. */
export function parseRoute(pathname: string): RouteInfo {
  const [chapter, lesson] = pathname.split("/").filter(Boolean)
  if (!chapter) return { kind: "home" }
  if (!lesson) return { kind: "chapter", chapter }
  return { kind: "lesson", chapter, lesson }
}
