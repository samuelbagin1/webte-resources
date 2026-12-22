"use client"

import dynamic from "next/dynamic"
import { useEffect, useState } from "react"
import { Search } from "lucide-react"

import { Button } from "@/components/ui/button"
import type { SearchItem } from "@/lib/content/nav"

const loadDialog = () => import("./search-dialog").then((m) => m.SearchDialog)
const SearchDialog = dynamic(loadDialog, { ssr: false })

/** Vyhľadávanie lekcií v dialógu otváranom tlačidlom alebo ⌘K / Ctrl+K. */
export function SearchCommand({ items, terms }: { items: SearchItem[]; terms?: string[] }) {
  const [open, setOpen] = useState(false)
  // Po prvom otvorení ostáva dialóg pripojený, aby dobehlo zatvorenie a vrátil sa fokus.
  const [used, setUsed] = useState(false)
  if (open && !used) setUsed(true)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      // Už samotný Ctrl alebo ⌘ začne sťahovať dialóg, takže po „K“ nečaká.
      if (e.key === "Control" || e.key === "Meta") void loadDialog()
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
      <Button
        variant="outline"
        size="sm"
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
        onPointerEnter={() => void loadDialog()}
        onFocus={() => void loadDialog()}
        className="h-9 rounded-full bg-raised font-normal text-muted-foreground shadow-raised max-sm:w-9 max-sm:px-0! sm:w-56 sm:justify-start sm:pl-3!"
      >
        <Search data-icon="inline-start" />
        {/* Na úzkom displeji ostane iba ikona, aby sa omrvinky zmestili na riadok. */}
        <span className="max-sm:sr-only">Hľadať</span>
        <kbd className="ml-auto hidden font-mono text-xs sm:inline">⌘K</kbd>
      </Button>
      {used && <SearchDialog items={items} terms={terms} open={open} onOpenChange={setOpen} />}
    </>
  )
}
