"use client"

import { useEffect, useRef, type RefObject } from "react"

import { isBlocked } from "./step-player/keyboard"

/**
 * Skratka jednej scény: `onKey` dostane povolenú klávesu rovnako ako klávesy
 * prehrávača (nie v poliach na písanie, nie s `Ctrl`, `Meta`, `Alt`). Vracia
 * `ref` pre ľubovoľný prvok vo vnútri `StepPlayer`.
 */
export function useSceneKey<T extends HTMLElement>(
  key: string,
  onKey: () => void
): RefObject<T | null> {
  const ref = useRef<T>(null)
  const latest = useRef(onKey)
  useEffect(() => {
    latest.current = onKey
  })
  useEffect(() => {
    const listen = (event: KeyboardEvent) => {
      const scene = ref.current?.closest<HTMLElement>(
        '[data-slot="step-player"]'
      )
      if (!scene || event.repeat || event.key.toLowerCase() !== key) return
      if (isBlocked(event, scene)) return
      event.preventDefault()
      latest.current()
    }
    document.addEventListener("keydown", listen)
    return () => document.removeEventListener("keydown", listen)
  }, [key])
  return ref
}
