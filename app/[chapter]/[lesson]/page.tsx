import { notFound } from "next/navigation"

import { getLesson, listLessons } from "@/lib/content"

export const dynamicParams = false

export function generateStaticParams() {
  return listLessons().map((l) => ({ chapter: l.chapterSlug, lesson: l.slug }))
}

export default async function Page({
  params,
}: {
  params: Promise<{ chapter: string; lesson: string }>
}) {
  const { chapter, lesson } = await params
  const entry = getLesson(chapter, lesson)
  if (!entry) notFound()
  const { default: Lesson } = await import(`@/content/${entry.dir}/${entry.file}`)
  return (
    <main className="mx-auto max-w-2xl p-6">
      <h1 className="text-2xl font-semibold text-foreground">{entry.title}</h1>
      <p className="mt-2 text-muted-foreground">{entry.description}</p>
      <article className="mt-6 text-foreground">
        <Lesson />
      </article>
    </main>
  )
}
