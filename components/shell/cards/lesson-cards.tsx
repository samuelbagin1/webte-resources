"use client"

import { Check, Dot } from "lucide-react"
import type { ReactNode } from "react"

import { lessonState, type LessonState } from "@/lib/progress"

import { IntentLink } from "../intent-link"
import { useProgress } from "../progress/use-progress"

/** Karta lekcie. */
export type LessonCard = {
  /** `kapitola/lekcia`. */
  key: string
  href: string
  title: string
  description?: string
  /** Dekoratívna kresba vykreslená na serveri. */
  drawing?: ReactNode
}

const STATES: Record<Exclude<LessonState, "new">, { label: string; Icon: typeof Check }> = {
  finished: { label: "dokončená", Icon: Check },
  visited: { label: "navštívená", Icon: Dot },
}

/** Stav lekcie textom a ikonou v rohu kresby, takže jeho načítanie nič neposunie. */
function State({ state }: { state: LessonState }) {
  const shown = state === "new" ? undefined : STATES[state]
  return (
    <span data-state={state} className="screen-label absolute top-3 right-3 flex items-center gap-1 text-xs">
      {shown && (
        <>
          <shown.Icon aria-hidden="true" className="size-3.5" />
          {shown.label}
        </>
      )}
    </span>
  )
}

/** Mriežka kariet lekcií: celá karta je jeden odkaz. */
export function LessonCards({ lessons, className }: { lessons: LessonCard[]; className?: string }) {
  const progress = useProgress()
  return (
    <ul className={className}>
      {lessons.map((lesson) => (
        <li key={lesson.key} className="flex min-w-0">
          <IntentLink
            href={lesson.href}
            className="relative flex w-full flex-col rounded-[1.125rem] border bg-raised p-1.5 shadow-raised outline-ring hover:border-input focus-visible:outline-2 focus-visible:outline-offset-2"
          >
            <span aria-hidden="true" className="lesson-screen grid h-28 place-items-center rounded-xl">
              {lesson.drawing}
            </span>
            <span className="flex flex-col gap-1 px-2.5 pt-3 pb-2">
              <span className="text-sm font-semibold wrap-anywhere text-heading">{lesson.title}</span>
              {lesson.description && (
                <span className="text-sm leading-5 text-muted-foreground">{lesson.description}</span>
              )}
            </span>
            <State state={lessonState(progress, lesson.key)} />
          </IntentLink>
        </li>
      ))}
    </ul>
  )
}
