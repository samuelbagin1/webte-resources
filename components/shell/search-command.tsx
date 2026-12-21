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
import { lessonHref, searchLessons, type SearchItem } from "@/lib/content/nav"

/** Zoznam výsledkov vyhľadávania filtrovaný podľa dotazu; hodnota položky je cesta lekcie. */
export function SearchResults({
  items,
  query,
}: {
  items: SearchItem[]
  query: string
}) {
  const results = useMemo(() => searchLessons(items, query), [items, query])
  return (
    <CommandList>
      {results.length === 0 && <p className="p-4 text-center text-sm text-muted-foreground">Nič sa nenašlo.</p>}
      {results.map((item) => {
        const href = lessonHref(item.chapterSlug, item.slug)
        return (
          <CommandItem key={href} value={href}>
            <div className="flex min-w-0 flex-col">
              <span>{item.title}</span>
              <span className="truncate text-xs font-normal text-muted-foreground">
                {item.chapterTitle} · {item.description}
              </span>
            </div>
          </CommandItem>
        )
      })}
    </CommandList>
  )
}

/** Vyhľadávanie lekcií v dialógu otváranom tlačidlom alebo ⌘K / Ctrl+K. */
export function SearchCommand({ items }: { items: SearchItem[] }) {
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
        Hľadať
        <kbd className="ml-2 hidden text-xs sm:inline">⌘K</kbd>
      </Button>
      <CommandDialog open={open} onOpenChange={setOpen} title="Hľadať lekciu" description="Hľadá v názvoch, popisoch a tagoch lekcií">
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
          <SearchResults items={items} query={query} />
        </Command>
      </CommandDialog>
    </>
  )
}
