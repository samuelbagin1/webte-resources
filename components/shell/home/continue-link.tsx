"use client"

import Link from "next/link"
import { ArrowRight } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { lessonHref } from "@/lib/content/nav"
import { resume, type LastPlace } from "@/lib/progress"

import { useProgress } from "../progress/use-progress"

/** Lekcia, na ktorú sa dá nadviazať. */
export type ContinueTarget = { key: string; title: string; chapterTitle: string }

function describe(target: ContinueTarget, place?: LastPlace): string {
  const step = place?.step?.match(/\d+$/)?.[0]
  return [target.chapterTitle, target.title, ...(step ? [`krok ${step}`] : [])].join(" · ")
}

/**
 * „Pokračuj“ na poslednú lekciu a krok, inak začiatok prvou lekciou. Popis má
 * vyhradené dva riadky, takže načítanie postupu neposunie obsah pod ním.
 */
export function ContinueLink({ lessons }: { lessons: ContinueTarget[] }) {
  const progress = useProgress()
  const place = resume(progress, lessons.map((lesson) => lesson.key))
  const target = lessons.find((lesson) => lesson.key === place?.lesson) ?? lessons[0]
  if (!target) return null
  const [chapter, slug] = target.key.split("/")
  return (
    <div className="flex flex-col items-start gap-2">
      <Link href={`${lessonHref(chapter, slug)}${place?.step ?? ""}`} className={buttonVariants({ size: "lg" })}>
        {place ? "Pokračuj" : "Začni prvou lekciou"}
        <ArrowRight data-icon="inline-end" aria-hidden="true" />
      </Link>
      <p data-slot="continue-target" className="min-h-[2lh] text-sm wrap-anywhere text-muted-foreground">
        {describe(target, place)}
      </p>
    </div>
  )
}
