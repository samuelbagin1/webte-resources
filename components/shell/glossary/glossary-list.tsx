"use client"

import Link from "next/link"
import { useState } from "react"

import { InlineText } from "@/components/learn/inline-text"

import { Input } from "@/components/ui/input"
import { filterByQuery } from "@/lib/content/nav"

/** Pojem pripravený na zobrazenie. */
export type GlossaryItem = {
  term: string
  definition: string
  anchor: string
  /** Lekcia, prípadne aj krok. */
  href: string
  where: string
}

/** Počet so správnym slovenským tvarom. */
const count = (n: number) => `${n} ${n === 1 ? "pojem" : n >= 2 && n <= 4 ? "pojmy" : "pojmov"}`

/** Zoznam pojmov s filtrom podľa pojmu a definície (bez diakritiky). */
export function GlossaryList({ terms }: { terms: GlossaryItem[] }) {
  const [query, setQuery] = useState("")
  const shown = filterByQuery(terms, query, (item) => `${item.term} ${item.definition}`)
  return (
    <>
      <div className="flex flex-col gap-2">
        <label htmlFor="glosar-filter" className="text-sm font-medium">
          Filtrovať pojmy
        </label>
        <Input id="glosar-filter" type="search" value={query} onChange={(e) => setQuery(e.target.value)} />
        <p role="status" className="text-sm text-muted-foreground">
          {shown.length ? count(shown.length) : "Žiadny pojem nezodpovedá filtru."}
        </p>
      </div>
      <dl className="border-t">
        {shown.map((item) => (
          <div key={item.anchor} id={item.anchor} className="scroll-mt-4 border-b px-1 py-3 target:bg-muted">
            <dt className="font-semibold wrap-anywhere">{item.term}</dt>
            <dd className="leading-7 wrap-anywhere">
              <InlineText text={item.definition} />
            </dd>
            <dd className="text-sm">
              <Link href={item.href} className="text-primary underline underline-offset-4 wrap-anywhere">
                {item.where}
              </Link>
            </dd>
          </div>
        ))}
      </dl>
    </>
  )
}
