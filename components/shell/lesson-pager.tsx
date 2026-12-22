import Link from "next/link"
import { ChevronLeft, ChevronRight } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { Pagination, PaginationContent, PaginationItem } from "@/components/ui/pagination"
import { lessonHref, type Adjacent, type LessonRef } from "@/lib/content/nav"
import { cn } from "@/lib/utils"

/**
 * Odkaz pagera. `PaginationPrevious` zo shadcn vykreslí obyčajné `<a>`, ktoré
 * nedostane `basePath`; tu je rovnaký vzhľad nad `next/link`.
 */
function PagerLink({ lesson, direction }: { lesson: LessonRef; direction: "prev" | "next" }) {
  const prev = direction === "prev"
  return (
    <Link
      href={lessonHref(lesson.chapterSlug, lesson.slug)}
      aria-label={`${prev ? "Predošlá" : "Ďalšia"} lekcia: ${lesson.title}`}
      data-slot="pagination-link"
      // Dlhý názov sa zalomí; pri zväčšení 200 % by inak roztiahol stránku.
      className={cn(buttonVariants({ variant: "ghost" }), "h-auto min-h-9 max-w-full whitespace-normal", prev ? "pl-2!" : "pr-2! text-right")}
    >
      {prev && <ChevronLeft data-icon="inline-start" />}
      <span className="hidden sm:block">{lesson.title}</span>
      {!prev && <ChevronRight data-icon="inline-end" />}
    </Link>
  )
}

/** Odkazy na predošlú a nasledujúcu lekciu (aj z inej kapitoly). */
export function LessonPager({ prev, next }: Adjacent<LessonRef>) {
  return (
    <Pagination className="mt-10 justify-between gap-2">
      <PaginationContent className="w-full justify-between">
        <PaginationItem className="min-w-0">{prev && <PagerLink lesson={prev} direction="prev" />}</PaginationItem>
        <PaginationItem className="min-w-0">{next && <PagerLink lesson={next} direction="next" />}</PaginationItem>
      </PaginationContent>
    </Pagination>
  )
}
