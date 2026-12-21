import Link from "next/link"

import { getContentTree } from "@/lib/content"

export default function Page() {
  const chapters = getContentTree()
  return (
    <main className="mx-auto max-w-2xl p-6">
      <h1 className="text-2xl font-semibold text-foreground">WEBTE</h1>
      <ul className="mt-6 flex flex-col gap-6">
        {chapters.map((chapter) => (
          <li key={chapter.slug}>
            <Link href={`/${chapter.slug}/`} className="font-medium text-foreground underline">
              {chapter.title}
            </Link>
            <ul className="mt-2 flex flex-col gap-1 text-sm text-muted-foreground">
              {chapter.lessons.map((lesson) => (
                <li key={lesson.slug}>
                  <Link href={`/${chapter.slug}/${lesson.slug}/`}>{lesson.title}</Link>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </main>
  )
}
