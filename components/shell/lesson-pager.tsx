import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"
import { lessonHref, type Adjacent, type LessonRef } from "@/lib/content/nav"

/** Odkazy na predošlú a nasledujúcu lekciu (aj z inej kapitoly). */
export function LessonPager({ prev, next }: Adjacent<LessonRef>) {
  return (
    <Pagination className="mt-10 justify-between gap-2">
      <PaginationContent className="w-full justify-between">
        <PaginationItem>
          {prev && (
            <PaginationPrevious
              href={lessonHref(prev.chapterSlug, prev.slug)}
              aria-label={`Predošlá lekcia: ${prev.title}`}
              text={prev.title}
            />
          )}
        </PaginationItem>
        <PaginationItem>
          {next && (
            <PaginationNext
              href={lessonHref(next.chapterSlug, next.slug)}
              aria-label={`Ďalšia lekcia: ${next.title}`}
              text={next.title}
            />
          )}
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  )
}
