"use client"

import { useEffect, useState } from "react"

import { parseStepHash } from "@/lib/step/hash"

/** Záložka so scénou: id a počet jej krokov. */
export type SnippetRef = { id: string; count: number }

/** Vybraná záložka; hash `#krok-<id>-<záložka>-<n>` v URL vyberie tú svoju. */
export function useSnippetHash(id: string, snippets: readonly SnippetRef[]) {
  const [selected, setSelected] = useState(snippets[0].id)
  const key = snippets.map((s) => `${s.id}:${s.count}`).join(" ")
  useEffect(() => {
    const read = () => {
      const match = key.split(" ").find((entry) => {
        const [snippet, count] = entry.split(":")
        return parseStepHash(window.location.hash, `${id}-${snippet}`, Number(count)) !== null
      })
      if (match) setSelected(match.split(":")[0])
    }
    read()
    window.addEventListener("hashchange", read)
    return () => window.removeEventListener("hashchange", read)
  }, [id, key])
  return [selected, setSelected] as const
}
