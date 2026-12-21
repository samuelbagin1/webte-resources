import Link from "next/link"
import { notFound } from "next/navigation"

import { getChapter, getContentTree } from "@/lib/content"

export const dynamicParams = false

export function generateStaticParams() {
  return getContentTree().map((c) => ({ chapter: c.slug }))
}

export default async function Page({ params }: { params: Promise<{ chapter: string }> }) {
  const { chapter: slug } = await params
  const chapter = getChapter(slug)
  if (!chapter) notFound()
  return (
    <main className="mx-auto max-w-2xl p-6">
      <h1 className="text-2xl font-semibold text-foreground">{chapter.title}</h1>
      {chapter.description && <p className="mt-2 text-muted-foreground">{chapter.description}</p>}
      <ul className="mt-6 flex flex-col gap-3">
        {chapter.lessons.map((lesson) => (
          <li key={lesson.slug}>
            <Link href={`/${chapter.slug}/${lesson.slug}/`} className="font-medium text-foreground underline">
              {lesson.title}
            </Link>
            <p className="text-sm text-muted-foreground">{lesson.description}</p>
          </li>
        ))}
      </ul>
    </main>
  )
}
