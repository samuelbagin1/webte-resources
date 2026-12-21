import { notFound } from "next/navigation"

import { HeaderTools } from "@/components/shell/header-tools"
import { LessonHeader } from "@/components/shell/lesson-header"
import { LessonPager } from "@/components/shell/lesson-pager"
import { getChapter, getLesson, listLessons } from "@/lib/content"
import { getAdjacent } from "@/lib/content/nav"

export const dynamicParams = false

export function generateStaticParams() {
  return listLessons().map((l) => ({ chapter: l.chapterSlug, lesson: l.slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ chapter: string; lesson: string }>
}) {
  const { chapter, lesson } = await params
  const entry = getLesson(chapter, lesson)
  return { title: entry?.title, description: entry?.description }
}

export default async function Page({
  params,
}: {
  params: Promise<{ chapter: string; lesson: string }>
}) {
  const { chapter, lesson } = await params
  const entry = getLesson(chapter, lesson)
  const parent = getChapter(chapter)
  if (!entry || !parent) notFound()
  const { default: Lesson } = await import(`@/content/${entry.dir}/${entry.file}`)
  const adjacent = getAdjacent(listLessons(), chapter, lesson)
  return (
    <>
      <LessonHeader chapter={parent} lesson={entry}>
        <HeaderTools />
      </LessonHeader>
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-4 p-6">
        <h1 className="text-2xl font-semibold text-foreground">{entry.title}</h1>
        <p className="text-muted-foreground">{entry.description}</p>
        <article className="text-foreground">
          <Lesson />
        </article>
        <LessonPager {...adjacent} />
      </div>
    </>
  )
}
