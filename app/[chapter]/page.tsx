import { notFound } from "next/navigation"

import { LessonCards } from "@/components/shell/cards/lesson-cards"
import { LessonDrawing } from "@/components/shell/cards/lesson-drawing"
import { HeaderTools } from "@/components/shell/header-tools"
import { LessonHeader } from "@/components/shell/lesson-header"
import { PageBody, PageHeader } from "@/components/shell/page-layout"
import { getChapter, getContentTree } from "@/lib/content"
import { lessonHref } from "@/lib/content/nav"

export const dynamicParams = false

export function generateStaticParams() {
  return getContentTree().map((c) => ({ chapter: c.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ chapter: string }> }) {
  const { chapter } = await params
  const entry = getChapter(chapter)
  return { title: entry?.title, description: entry?.description }
}

export default async function Page({ params }: { params: Promise<{ chapter: string }> }) {
  const { chapter: slug } = await params
  const chapter = getChapter(slug)
  if (!chapter) notFound()
  return (
    <>
      <LessonHeader chapter={chapter}>
        <HeaderTools />
      </LessonHeader>
      <PageBody>
        <PageHeader
          eyebrow={`Kapitola ${chapter.order}`}
          title={chapter.title}
          lead={chapter.description}
          meta={[`Počet lekcií: ${chapter.lessons.length}`]}
        />
        <LessonCards
          className="grid gap-4 sm:grid-cols-2"
          lessons={chapter.lessons.map((lesson) => ({
            key: `${chapter.slug}/${lesson.slug}`,
            href: lessonHref(chapter.slug, lesson.slug),
            title: lesson.title,
            description: lesson.description,
            drawing: <LessonDrawing lesson={`${chapter.slug}/${lesson.slug}`} icon={chapter.icon} />,
          }))}
        />
      </PageBody>
    </>
  )
}
