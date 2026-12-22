import { chapterHref, lessonHref } from "@/lib/content/nav"

import { LessonCards, type LessonCard } from "../cards/lesson-cards"
import { IntentLink } from "../intent-link"

/** Kapitola mapy. */
export type MapChapter = {
  slug: string
  order: number
  title: string
  description?: string
  lessons: (Pick<LessonCard, "title" | "description" | "drawing"> & { slug: string })[]
}

/** Mapa kapitol: vľavo číslo, názov a popis, vpravo karty lekcií s ich stavom. */
export function ChapterMap({ chapters }: { chapters: MapChapter[] }) {
  return (
    <div className="@container flex flex-col">
      {chapters.map((chapter) => (
        <section
          key={chapter.slug}
          aria-labelledby={`kapitola-${chapter.slug}`}
          className="grid gap-6 border-t py-10 @2xl:grid-cols-[13rem_minmax(0,1fr)]"
        >
          <div className="flex min-w-0 flex-col gap-2">
            <h2 id={`kapitola-${chapter.slug}`} className="text-xl font-semibold tracking-tight">
              <IntentLink href={chapterHref(chapter.slug)} className="inline-block py-0.5 underline-offset-4 hover:underline">
                <span className="mb-1 block font-mono text-xs font-normal text-muted-foreground">{chapter.order}. </span>
                {chapter.title}
              </IntentLink>
            </h2>
            {chapter.description && <p className="text-sm leading-6 text-muted-foreground">{chapter.description}</p>}
          </div>
          <LessonCards
            lessons={chapter.lessons.map((lesson) => ({
              ...lesson,
              key: `${chapter.slug}/${lesson.slug}`,
              href: lessonHref(chapter.slug, lesson.slug),
            }))}
            className="grid content-start gap-4 @md:grid-cols-2" />
        </section>
      ))}
    </div>
  )
}
