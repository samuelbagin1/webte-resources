"use client"

import { useRef, useState, type KeyboardEvent } from "react"

import { neighbor } from "@/lib/dom/overview-facts"
import type { OverviewNode } from "@/lib/scenario/dom-overview"

/**
 * Výber uzla: prechod myšou ho ukáže dočasne, klik, ťuk a fokus natrvalo.
 * Graf je jedna zastávka tabulátora, šípky sa pohybujú po vzťahoch stromu.
 */
export function useOverviewSelection(nodes: readonly OverviewNode[]) {
  const root = useRef<HTMLElement>(null)
  const [pinned, setPinned] = useState<string | null>(null)
  const [hovered, setHovered] = useState<string | null>(null)
  const select = (id: string) => {
    setPinned(id)
    setHovered(null)
  }
  const onKey = (event: KeyboardEvent, id: string) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return
    if (event.key === "Escape") {
      setPinned(null)
      setHovered(null)
      return
    }
    if (!event.key.startsWith("Arrow") && event.key !== "Home") return
    event.preventDefault()
    event.stopPropagation()
    const next = neighbor(nodes, id, event.key)
    if (next) root.current?.querySelector<HTMLElement>(`[data-overview-node="${next}"]`)?.focus()
  }
  return { root, active: hovered ?? pinned, tabStop: pinned ?? nodes[0].id, select, hover: setHovered, onKey }
}
