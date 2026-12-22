"use client"

import { useRouter } from "next/navigation"
import { useEffect, useMemo, useState } from "react"
import { Search } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Command,
  CommandDialog,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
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

/** Vyhľadávanie lekcií v dialógu otváranom tlačidlom alebo ⌘K / Ctrl+K. */
export function SearchCommand({ items, terms }: { items: SearchItem[]; terms?: string[] }) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        setOpen((o) => !o)
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [])
  return (
    <>
      <Button variant="outline" size="sm" onClick={() => setOpen(true)} className="text-muted-foreground">
        <Search data-icon="inline-start" />
        {/* Na úzkom displeji ostane iba ikona, aby sa omrvinky zmestili na riadok. */}
        <span className="max-sm:sr-only">Hľadať</span>
        <kbd className="ml-2 hidden text-xs sm:inline">⌘K</kbd>
      </Button>
      <CommandDialog open={open} onOpenChange={setOpen} title="Hľadať lekciu" description="Hľadá v názvoch, popisoch a tagoch lekcií a v pojmoch glosára">
        <Command
          filter={false}
          query={query}
          onQueryChange={setQuery}
          onAction={(href) => {
            setOpen(false)
            router.push(String(href))
          }}
        >
          <CommandInput placeholder="Hľadať lekciu…" />
          <SearchResults items={items} terms={terms} query={query} />
        </Command>
      </CommandDialog>
    </>
  )
}
