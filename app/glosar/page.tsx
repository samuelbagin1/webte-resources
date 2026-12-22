import type { Metadata } from "next"

import { GlossaryList } from "@/components/shell/glossary/glossary-list"
import { HeaderTools } from "@/components/shell/header-tools"
import { LessonHeader } from "@/components/shell/lesson-header"
import { getContentTree, getGlossary } from "@/lib/content"
import { lessonHref, termAnchor } from "@/lib/content/nav"

const TITLE = "Glosár"

export const metadata: Metadata = {
  title: TITLE,
  description: "Pojmy z lekcií s definíciou a odkazom na miesto, kde sa ukazujú.",
}

export default function Page() {
  const lessons = new Map(
    getContentTree().flatMap((chapter) =>
      chapter.lessons.map((lesson) => [
        `${chapter.slug}/${lesson.slug}`,
        { href: lessonHref(chapter.slug, lesson.slug), title: `${chapter.title} · ${lesson.title}` },
      ])
    )
  )
  const terms = getGlossary().flatMap(({ term, definition, lesson, step }) => {
    const target = lessons.get(lesson)
    // Koncept v produkcii nemá stránku.
    if (!target) return []
    const where = step ? `${target.title} · krok ${step.match(/\d+$/)![0]}` : target.title
    return [{ term, definition, anchor: termAnchor(term), href: `${target.href}${step ?? ""}`, where }]
  })
  return (
    <>
      <LessonHeader chapter={{ slug: "glosar", title: TITLE }}>
        <HeaderTools />
      </LessonHeader>
      <div className="mx-auto flex w-full max-w-3xl min-w-0 flex-col gap-4 p-6">
        <h1 className="text-2xl font-semibold text-foreground">{TITLE}</h1>
        <GlossaryList terms={terms} />
      </div>
    </>
  )
}
