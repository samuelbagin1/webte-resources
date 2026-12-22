"use client"

import { useRouter } from "next/navigation"
import { useState } from "react"

import { Command, CommandDialog, CommandInput } from "@/components/ui/command"
import type { SearchItem } from "@/lib/content/nav"

import { SearchResults } from "./search-results"

/** Dialóg vyhľadávania. Jeho kód sa sťahuje až pri prvom použití (`SearchCommand`). */
export function SearchDialog({
  items,
  terms,
  open,
  onOpenChange,
}: {
  items: SearchItem[]
  terms?: string[]
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const router = useRouter()
  const [query, setQuery] = useState("")
  return (
    <CommandDialog open={open} onOpenChange={onOpenChange} title="Hľadať lekciu" description="Hľadá v názvoch, popisoch a tagoch lekcií a v pojmoch glosára">
      <Command
        filter={false}
        query={query}
        onQueryChange={setQuery}
        onAction={(href) => {
          onOpenChange(false)
          router.push(String(href))
        }}
      >
        <CommandInput placeholder="Hľadať lekciu…" />
        <SearchResults items={items} terms={terms} query={query} />
      </Command>
    </CommandDialog>
  )
}
