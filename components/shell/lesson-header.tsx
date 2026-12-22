import Link from "next/link"

import { Badge } from "@/components/ui/badge"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Separator } from "@/components/ui/separator"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { chapterHref } from "@/lib/content/nav"

interface LessonHeaderProps {
  chapter?: { slug: string; title: string }
  lesson?: { title: string; lecture?: number[] }
  /** Sloty vpravo: vyhľadávanie a prepínač témy. */
  children?: React.ReactNode
}

/** Cieľ odkazu „Preskočiť na obsah“: hneď za hornou lištou. */
export function ContentStart() {
  return <div id="obsah" tabIndex={-1} className="outline-none" />
}

/** Horná lišta: tlačidlo panela, omrvinky Kapitola › Lekcia, odznak prednášky a sloty vpravo. */
export function LessonHeader({ chapter, lesson, children }: LessonHeaderProps) {
  return (
    <>
      <header className="flex h-14 shrink-0 items-center gap-2 border-b px-4">
        <SidebarTrigger aria-label="Prepnúť bočný panel" />
        <Separator orientation="vertical" className="data-vertical:h-4 data-vertical:self-center" />
        <Breadcrumb className="min-w-0">
          <BreadcrumbList className="flex-nowrap">
            <BreadcrumbItem>
              <BreadcrumbLink className="py-0.5" render={<Link href="/" />}>Domov</BreadcrumbLink>
            </BreadcrumbItem>
            {chapter && (
              <>
                <BreadcrumbSeparator />
                <BreadcrumbItem className={lesson ? undefined : "min-w-0"}>
                  {lesson ? (
                    <BreadcrumbLink className="py-0.5" render={<Link href={chapterHref(chapter.slug)} />}>
                      {chapter.title}
                    </BreadcrumbLink>
                  ) : (
                    <BreadcrumbPage className="truncate">{chapter.title}</BreadcrumbPage>
                  )}
                </BreadcrumbItem>
              </>
            )}
            {lesson && (
              <>
                <BreadcrumbSeparator />
                <BreadcrumbItem className="min-w-0">
                  <BreadcrumbPage className="truncate">
                    {lesson.title}
                  </BreadcrumbPage>
                </BreadcrumbItem>
              </>
            )}
          </BreadcrumbList>
        </Breadcrumb>
        {lesson?.lecture?.map((n) => (
          <Badge key={n} variant="secondary" className="hidden md:inline-flex">
            Prednáška {n}
          </Badge>
        ))}
        <div className="ml-auto flex items-center gap-2">{children}</div>
      </header>
      <ContentStart />
    </>
  )
}
