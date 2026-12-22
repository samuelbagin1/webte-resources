"use client"

import { useMemo } from "react"

import { CommandItem, CommandList } from "@/components/ui/command"
import { filterByQuery, lessonHref, searchLessons, termHref, type SearchItem } from "@/lib/content/nav"

/** Jeden výsledok: hodnota položky je cieľová cesta. */
function Result({ href, title, detail }: { href: string; title: string; detail: string }) {
  return (
    <CommandItem value={href}>
      <div className="flex min-w-0 flex-col">
        <span>{title}</span>
        <span className="truncate text-xs font-normal text-muted-foreground">{detail}</span>
      </div>
    </CommandItem>
  )
}

/** Výsledky vyhľadávania: lekcie, a ak je dotaz, aj pojmy glosára. */
export function SearchResults({
  items,
  terms = [],
  query,
}: {
  items: SearchItem[]
  terms?: string[]
  query: string
}) {
  const results = useMemo(() => searchLessons(items, query), [items, query])
  const found = useMemo(() => (query.trim() ? filterByQuery(terms, query, (term) => term) : []), [terms, query])
  return (
    <CommandList>
      {results.length + found.length === 0 && <p className="p-4 text-center text-sm text-muted-foreground">Nič sa nenašlo.</p>}
      {results.map((item) => {
        const href = lessonHref(item.chapterSlug, item.slug)
        return <Result key={href} href={href} title={item.title} detail={`${item.chapterTitle} · ${item.description}`} />
      })}
      {found.map((term) => (
        <Result key={term} href={termHref(term)} title={term} detail="Pojem v glosári" />
      ))}
    </CommandList>
  )
}
