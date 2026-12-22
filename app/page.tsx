import Link from "next/link"

import { LessonDrawing } from "@/components/shell/cards/lesson-drawing"
import { HeaderTools } from "@/components/shell/header-tools"
import { ChapterMap } from "@/components/shell/home/chapter-map"
import { ClearProgress } from "@/components/shell/home/clear-progress"
import { ContinueLink } from "@/components/shell/home/continue-link"
import { Numbers } from "@/components/shell/home/numbers"
import { LessonHeader } from "@/components/shell/lesson-header"
import { PageBody, PageHeader } from "@/components/shell/page-layout"
import { getContentTree, getGlossary } from "@/lib/content"
import { GLOSSARY_PATH } from "@/lib/content/nav"

const link = "text-primary underline underline-offset-4"

/** Kapitoly pre mapu; kresby kariet sa vykreslia tu na serveri. */
function toMap(chapters: ReturnType<typeof getContentTree>) {
  return chapters.map(({ slug, order, title, description, icon, lessons }) => ({
    slug,
    order,
    title,
    description,
    lessons: lessons.map((lesson) => ({
      slug: lesson.slug,
      title: lesson.title,
      description: lesson.description,
      drawing: <LessonDrawing lesson={`${slug}/${lesson.slug}`} icon={icon} />,
    })),
  }))
}

export default function Page() {
  const chapters = getContentTree()
  const lessons = chapters.flatMap((chapter) =>
    chapter.lessons.map((lesson) => ({
      key: `${chapter.slug}/${lesson.slug}`,
      title: lesson.title,
      chapterTitle: chapter.title,
    }))
  )
  return (
    <>
      <LessonHeader>
        <HeaderTools />
      </LessonHeader>
      <PageBody>
        <PageHeader
          eyebrow="HTML · CSS · DOM · JavaScript · grafika"
          title="WEBTE Interaktívne"
          titleClassName="max-w-[9ch] md:text-5xl"
          lead="Lekcie z webových technológií: HTML, CSS, DOM, JavaScript a grafika. Lekcie krok po kroku ukazujú kód a jeho účinok."
        >
          <div className="mt-6">
            <ContinueLink lessons={lessons} />
          </div>
          <Numbers
            items={[
              ["Lekcie", lessons.length],
              ["Kapitoly", chapters.length],
              ["Pojmy v glosári", getGlossary().length],
            ]}
          />
          <p className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm">
            <Link href={GLOSSARY_PATH} className={link}>
              Glosár pojmov
            </Link>
            <Link href="/pre-ai-asistentov/" className={link}>
              Použitie s AI asistentom
            </Link>
          </p>
        </PageHeader>
        <ChapterMap chapters={toMap(chapters)} />
        <p className="mb-3 max-w-2xl border-t pt-8 text-sm text-muted-foreground">
          Lekcia je navštívená po otvorení a dokončená po skontrolovaní všetkých otázok kvízu. Pri vypnutom testovaní
          sa kvíz neukazuje, takže lekcia ostane navštívená. Postup sa ukladá iba v tomto prehliadači.
        </p>
        <ClearProgress />
      </PageBody>
    </>
  )
}
