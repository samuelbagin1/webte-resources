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

/** Čas presunu bodu o jeden stupeň a trvanie rozsvietenia stupňa s poslucháčom. */
const STEP_MS = 160
const GLOW_MS = 500

/** Animuje bod po zmeraných stupňoch skutočnej cesty a rozsvieti stupeň, keď sa na ňom zavolá poslucháč. */
export function useEventPulse(event?: DomEventTrace) {
  const diagram = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const root = diagram.current
    const pulse = root?.querySelector<HTMLElement>("[data-event-pulse]")
    if (!root || !pulse?.animate || !event || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return
    const origin = root.getBoundingClientRect()
    const stops = route(event).flatMap((stop) => {
      const level = root.querySelector<HTMLElement>(`[data-event-level="${stop.pathIndex}"]`)
      return level ? [{ ...stop, level }] : []
    })
    if (!stops.length) return
    const keys = stops.map(({ level, phase }) => {
      const row = level.getBoundingClientRect()
      return {
        transform: `translate(${row.left - origin.left}px, ${row.top - origin.top + (row.height - 8) / 2}px)`,
        backgroundColor: color[phase], opacity: 1,
      }
    })
    const animations = [pulse.animate([...keys, { ...keys.at(-1)!, opacity: 0 }], { duration: keys.length * STEP_MS })]
    stops.forEach(({ level, phase, pathIndex }, index) => {
      if (!event.visits.some((visit) => visit.pathIndex === pathIndex && visit.phase === phase)) return
      animations.push(level.animate(
        [{ backgroundColor: `color-mix(in oklab, ${color[phase]} 45%, transparent)` }, { backgroundColor: "transparent" }],
        { delay: index * STEP_MS, duration: GLOW_MS, easing: "ease-out" }))
    })
    return () => animations.forEach((animation) => animation.cancel())
  }, [event])
  return diagram
}
