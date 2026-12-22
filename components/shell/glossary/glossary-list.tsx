"use client"

import { useState } from "react"

import { InlineText } from "@/components/learn/inline-text"

import { Input } from "@/components/ui/input"
import { filterByQuery } from "@/lib/content/nav"

import { IntentLink } from "../intent-link"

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
      <dl className="-mx-3 mt-6 flex flex-col gap-2">
        {shown.map((item) => (
          <div key={item.anchor} id={item.anchor} className="scroll-mt-4 rounded-xl px-3 py-3 target:bg-inset target:ring-1 target:ring-border">
            <dt className="font-semibold wrap-anywhere">{item.term}</dt>
            <dd className="leading-7 wrap-anywhere text-muted-foreground">
              <InlineText text={item.definition} />
            </dd>
            <dd className="text-sm">
              <IntentLink href={item.href} className="inline-block py-1 text-primary underline underline-offset-4 wrap-anywhere">
                {item.where}
              </IntentLink>
            </dd>
          </div>
        ))}
      </dl>
    </>
  )
}
