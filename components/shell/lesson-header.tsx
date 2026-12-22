import Link from "next/link"

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { chapterHref } from "@/lib/content/nav"

interface LessonHeaderProps {
  chapter?: { slug: string; title: string }
  lesson?: { title: string }
  /** Sloty vpravo: vyhľadávanie a prepínač témy. */
  children?: React.ReactNode
}

/** Cieľ odkazu „Preskočiť na obsah“: hneď za hornou lištou. */
export function ContentStart() {
  return <div id="obsah" tabIndex={-1} className="outline-none" />
}

/**
 * Horná lišta bez deliacej čiary, drží sa hore a obsah pod ňou mizne do stratena
 * (`app/surfaces.css`): tlačidlo panela, omrvinky Kapitola › Lekcia a sloty vpravo.
 */
export function LessonHeader({ chapter, lesson, children }: LessonHeaderProps) {
  return (
    <>
      <header data-slot="app-header" className="sticky top-0 z-30 flex h-(--header-height) shrink-0 items-center gap-2 px-3 sm:px-5">
        <SidebarTrigger aria-label="Prepnúť bočný panel" className="text-muted-foreground" />
        <Breadcrumb className="min-w-0">
          <BreadcrumbList className="flex-nowrap text-xs">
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
        <div className="ml-auto flex items-center gap-2">{children}</div>
      </header>
      <ContentStart />
    </>
  )
}
