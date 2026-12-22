"use client"

import { usePathname } from "next/navigation"
import { useEffect } from "react"

import { parseRoute, type NavChapter } from "@/lib/content/nav"
import { finish, progressStore, QUIZ_DONE_EVENT, STEP_EVENT, stepHash, visit } from "@/lib/progress"

/** Kľúč lekcie na aktuálnej adrese, ak taká lekcia existuje. */
function lessonKey(pathname: string, chapters: NavChapter[]): string | undefined {
  const route = parseRoute(pathname)
  if (route.kind !== "lesson") return undefined
  const known = chapters.find((c) => c.slug === route.chapter)?.lessons.some((l) => l.slug === route.lesson)
  return known ? `${route.chapter}/${route.lesson}` : undefined
}

/** Zapisuje otvorenie lekcie, zmenu kroku a skontrolovaný kvíz. Nič nevykresľuje. */
export function ProgressTracker({ chapters }: { chapters: NavChapter[] }) {
  const lesson = lessonKey(usePathname(), chapters)
  useEffect(() => {
    if (!lesson) return
    const place = () => progressStore.update((p) => visit(p, lesson, stepHash(window.location.hash)))
    const done = () => progressStore.update((p) => finish(p, lesson))
    place()
    window.addEventListener(STEP_EVENT, place)
    window.addEventListener("hashchange", place)
    window.addEventListener(QUIZ_DONE_EVENT, done)
    return () => {
      window.removeEventListener(STEP_EVENT, place)
      window.removeEventListener("hashchange", place)
      window.removeEventListener(QUIZ_DONE_EVENT, done)
    }
  }, [lesson])
  return null
}
