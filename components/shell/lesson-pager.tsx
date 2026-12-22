import Link from "next/link"
import { ArrowLeft, ArrowRight } from "lucide-react"

import { Pagination, PaginationContent, PaginationItem } from "@/components/ui/pagination"
import { lessonHref, type Adjacent, type LessonRef } from "@/lib/content/nav"
import { cn } from "@/lib/utils"

/**
 * Odkaz pagera. `PaginationPrevious` zo shadcn vykreslí obyčajné `<a>`, ktoré
 * nedostane `basePath`, preto je tu `next/link`.
 */
function PagerLink({ lesson, direction }: { lesson: LessonRef; direction: "prev" | "next" }) {
  const prev = direction === "prev"
  return (
    <Link
      href={lessonHref(lesson.chapterSlug, lesson.slug)}
      aria-label={`${prev ? "Predošlá" : "Ďalšia"} lekcia: ${lesson.title}`}
      data-slot="pagination-link"
      // Dlhý názov sa zalomí; pri zväčšení 200 % by inak roztiahol stránku.
      className={cn(
        "flex max-w-full min-w-0 flex-col gap-1 rounded-lg py-1 outline-ring focus-visible:outline-2",
        !prev && "items-end text-right"
      )}
    >
      <span className="text-xs text-muted-foreground">{prev ? "Predošlá" : "Ďalšia"}</span>
      <span className="flex min-w-0 items-center gap-2 text-sm font-medium text-foreground">
        {prev && <ArrowLeft aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />}
        <span className="min-w-0 wrap-anywhere">{lesson.title}</span>
        {!prev && <ArrowRight aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />}
      </span>
    </Link>
  )
}

/** Odkazy na predošlú a nasledujúcu lekciu (aj z inej kapitoly). */
export function LessonPager({ prev, next }: Adjacent<LessonRef>) {
  return (
    <Pagination className="mt-16 border-t pt-6">
      <PaginationContent className="grid w-full grid-cols-2 items-start gap-4">
        <PaginationItem className="flex min-w-0 justify-start">
          {prev && <PagerLink lesson={prev} direction="prev" />}
        </PaginationItem>
        <PaginationItem className="flex min-w-0 justify-end">
          {next && <PagerLink lesson={next} direction="next" />}
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  )
}
