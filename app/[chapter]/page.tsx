import { notFound } from "next/navigation"

import { HeaderTools } from "@/components/shell/header-tools"
import { IntentLink } from "@/components/shell/intent-link"
import { LessonHeader } from "@/components/shell/lesson-header"
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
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
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 p-6">
        <div className="flex flex-col gap-2">
          <h1 className="text-2xl font-semibold text-foreground">{chapter.title}</h1>
          {chapter.description && <p className="text-muted-foreground">{chapter.description}</p>}
        </div>
        <div className="grid gap-4">
          {chapter.lessons.map((lesson) => (
            <IntentLink key={lesson.slug} href={lessonHref(chapter.slug, lesson.slug)}>
              <Card className="transition-colors hover:bg-muted">
                <CardHeader>
                  <CardTitle>{lesson.title}</CardTitle>
                  <CardDescription>{lesson.description}</CardDescription>
                </CardHeader>
              </Card>
            </IntentLink>
          ))}
        </div>
      </div>
    </>
  )
}
