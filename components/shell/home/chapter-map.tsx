"use client"

import Link from "next/link"
import { Check, Dot } from "lucide-react"

import { chapterHref, lessonHref } from "@/lib/content/nav"
import { lessonState, type LessonState } from "@/lib/progress"

import { useProgress } from "../progress/use-progress"

/** Kapitola mapy. */
export type MapChapter = {
  slug: string
  order: number
  title: string
  description?: string
  lessons: { slug: string; title: string }[]
}

const STATES: Record<Exclude<LessonState, "new">, { label: string; Icon: typeof Check }> = {
  finished: { label: "dokončená", Icon: Check },
  visited: { label: "navštívená", Icon: Dot },
}

/** Stav lekcie textom a ikonou. Stĺpec má pevnú šírku aj bez stavu. */
function State({ state }: { state: LessonState }) {
  const shown = state === "new" ? undefined : STATES[state]
  return (
    <span data-state={state} className="flex w-28 shrink-0 items-center justify-end gap-1 text-xs text-muted-foreground">
      {shown && (
        <>
          <shown.Icon aria-hidden="true" className="size-4" />
          {shown.label}
        </>
      )}
    </span>
  )
}

/** Mapa kapitol s lekciami a ich stavom. */
export function ChapterMap({ chapters }: { chapters: MapChapter[] }) {
  const progress = useProgress()
  return (
    <div className="flex flex-col gap-8">
      {chapters.map((chapter) => (
        <section key={chapter.slug} aria-labelledby={`kapitola-${chapter.slug}`} className="flex flex-col gap-2">
          <h2 id={`kapitola-${chapter.slug}`} className="text-lg font-semibold">
            <Link href={chapterHref(chapter.slug)} className="underline-offset-4 hover:underline">
              {chapter.order}. {chapter.title}
            </Link>
          </h2>
          {chapter.description && <p className="text-sm text-muted-foreground">{chapter.description}</p>}
          <ul className="border-t">
            {chapter.lessons.map((lesson) => (
              <li key={lesson.slug} className="border-b">
                <Link
                  href={lessonHref(chapter.slug, lesson.slug)}
                  className="flex min-h-11 items-center gap-3 rounded-md px-1 py-2 hover:bg-muted"
                >
                  <span className="min-w-0 flex-1 wrap-anywhere">{lesson.title}</span>
                  <State state={lessonState(progress, `${chapter.slug}/${lesson.slug}`)} />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}
