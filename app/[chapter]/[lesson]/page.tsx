import { notFound } from "next/navigation"

import { HeaderTools } from "@/components/shell/header-tools"
import { LessonHeader } from "@/components/shell/lesson-header"
import { LessonPager } from "@/components/shell/lesson-pager"
import { LessonSwitches } from "@/components/shell/switches/lesson-switches"
import { PageBody, PageHeader } from "@/components/shell/page-layout"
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
        <LessonSwitches />
        <HeaderTools />
      </LessonHeader>
      <PageBody wide>
        <PageHeader
          eyebrow={[parent.title, ...(entry.lecture ?? []).map((n) => `Prednáška ${n}`)].join(" · ")}
          title={entry.title}
          lead={entry.description}
          meta={[
            `Lekcia ${parent.lessons.findIndex((item) => item.slug === entry.slug) + 1} z ${parent.lessons.length}`,
            !!entry.minutes && `${entry.minutes} min`,
          ]}
        />
        <article className="text-foreground [&>:first-child]:mt-0">
          <Lesson />
        </article>
        <LessonPager {...adjacent} />
      </PageBody>
    </>
  )
}
