import Link from "next/link"

import { HeaderTools } from "@/components/shell/header-tools"
import { ChapterMap } from "@/components/shell/home/chapter-map"
import { ClearProgress } from "@/components/shell/home/clear-progress"
import { ContinueLink } from "@/components/shell/home/continue-link"
import { LessonHeader } from "@/components/shell/lesson-header"
import { getContentTree } from "@/lib/content"
import { GLOSSARY_PATH } from "@/lib/content/nav"

const link = "text-primary underline underline-offset-4"

export default function Page() {
  const chapters = getContentTree()
  const lessons = chapters.flatMap((chapter) =>
    chapter.lessons.map((lesson) => ({
      key: `${chapter.slug}/${lesson.slug}`,
      title: lesson.title,
      chapterTitle: chapter.title,
    }))
  )
  const map = chapters.map(({ slug, order, title, description, lessons: list }) => ({
    slug,
    order,
    title,
    description,
    lessons: list.map((lesson) => ({ slug: lesson.slug, title: lesson.title })),
  }))
  return (
    <>
      <LessonHeader>
        <HeaderTools />
      </LessonHeader>
      <div className="mx-auto flex w-full max-w-3xl min-w-0 flex-col gap-8 p-6">
        <div className="flex flex-col gap-3">
          <h1 className="text-2xl font-semibold text-foreground">WEBTE Interaktívne</h1>
          <p className="leading-7">
            Lekcie z webových technológií: HTML, CSS, DOM, JavaScript a grafika. Lekcie krok po kroku ukazujú kód a
            jeho účinok.
          </p>
        </div>
        <ContinueLink lessons={lessons} />
        <p className="flex flex-wrap gap-x-6 gap-y-2">
          <Link href={GLOSSARY_PATH} className={link}>
            Glosár pojmov
          </Link>
          <Link href="/pre-ai-asistentov/" className={link}>
            Použitie s AI asistentom
          </Link>
        </p>
        <ChapterMap chapters={map} />
        <p className="text-sm text-muted-foreground">
          Lekcia je navštívená po otvorení a dokončená po skontrolovaní všetkých otázok kvízu. Postup sa ukladá iba v
          tomto prehliadači.
        </p>
        <ClearProgress />
      </div>
    </>
  )
}
