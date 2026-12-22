"use client"

import { useEffect, useRef } from "react"

import type { DomEventTrace } from "@/lib/dom/types"

const color = { 1: "var(--css)", 2: "var(--dom)", 3: "var(--html)" } as Record<number, string>

function route(event: DomEventTrace) {
  let index = event.path.length - 1
  const trail = [{ pathIndex: index, phase: event.visits[0]?.phase ?? 1 }]
  for (const visit of event.visits) {
    if (visit.pathIndex < 0) continue
    // Medzi zachytávaním a bublaním prejde trasa cieľom aj bez cieľového poslucháča.
    if (visit.phase === 3 && trail.at(-1)?.phase === 1) {
      while (index > 0) trail.push({ pathIndex: --index, phase: 1 })
    }
    while (index !== visit.pathIndex) {
      index += Math.sign(visit.pathIndex - index)
      trail.push({ pathIndex: index, phase: visit.phase })
    }
    trail.push(visit)
  }
  return trail
}

/** Animuje jediný bod medzi zmeranými polohami stupňov skutočnej cesty. */
export function useEventPulse(event?: DomEventTrace) {
  const diagram = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const root = diagram.current
    const pulse = root?.querySelector<HTMLElement>("[data-event-pulse]")
    if (!root || !pulse?.animate || !event || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return
    const origin = root.getBoundingClientRect()
    const keys = route(event).flatMap(({ pathIndex, phase }) => {
      const row = root.querySelector(`[data-event-level="${pathIndex}"]`)?.getBoundingClientRect()
      if (!row) return []
      return [{
        transform: `translate(${row.left - origin.left}px, ${row.top - origin.top + (row.height - 8) / 2}px)`,
        backgroundColor: color[phase], opacity: 1,
      }]
    })
    if (!keys.length) return
    const animation = pulse.animate([...keys, { ...keys.at(-1)!, opacity: 0 }], {
      duration: Math.max(400, keys.length * 85),
    })
    return () => animation.cancel()
  }, [event])
  return diagram
}
