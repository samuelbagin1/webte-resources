import Link from "next/link"

import { HeaderTools } from "@/components/shell/header-tools"
import { LessonHeader } from "@/components/shell/lesson-header"
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { getContentTree } from "@/lib/content"
import { chapterHref } from "@/lib/content/nav"

export default function Page() {
  const chapters = getContentTree()
  return (
    <>
      <LessonHeader>
        <HeaderTools />
      </LessonHeader>
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 p-6">
        <h1 className="text-2xl font-semibold text-foreground">WEBTE</h1>
        <div className="grid gap-4 sm:grid-cols-2">
          {chapters.map((chapter) => (
            <Link key={chapter.slug} href={chapterHref(chapter.slug)}>
              <Card className="h-full transition-colors hover:bg-muted">
                <CardHeader>
                  <CardTitle>
                    {chapter.order}. {chapter.title}
                  </CardTitle>
                  {chapter.description && <CardDescription>{chapter.description}</CardDescription>}
                </CardHeader>
              </Card>
            </Link>
          ))}
        </div>
      </div>
    </>
  )
}
