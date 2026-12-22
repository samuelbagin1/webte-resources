"use client"

import { useLayoutEffect, useState, type RefObject } from "react"

/** Jedna šípka v súradniciach kontajnera. */
export type Arrow = { key: string; path: string; fresh: boolean }

/** Poloha voči kontajneru z rozloženia, bez vplyvu animácií `transform`. */
function offsetIn(element: HTMLElement, root: HTMLElement) {
  let x = 0
  let y = 0
  for (let node: HTMLElement | null = element; node && node !== root; node = node.offsetParent as HTMLElement | null) {
    x += node.offsetLeft
    y += node.offsetTop
  }
  return { x, y, width: element.offsetWidth, height: element.offsetHeight }
}

/** Šípky od prvkov `[data-arrow-to]` k ľavému okraju karty `[data-card]`. */
function measure(root: HTMLElement): Arrow[] {
  const sources = [...root.querySelectorAll<HTMLElement>("[data-arrow-to]")]
  const used = new Map<string, number>()
  return sources.flatMap((source) => {
    const id = source.dataset.arrowTo!
    const card = root.querySelector<HTMLElement>(`[data-card="${id}"]`)
    if (!card) return []
    const nth = used.get(id) ?? 0
    used.set(id, nth + 1)
    const from = offsetIn(source, root)
    const to = offsetIn(card, root)
    const sx = from.x + from.width
    const sy = from.y + from.height / 2
    const tx = to.x - 1
    // Každý ďalší odkaz na tú istú kartu končí nižšie, aby boli vidieť obe šípky.
    const ty = to.y + Math.min(to.height - 6, 11 + nth * 11)
    const bend = Math.max(10, (tx - sx) / 2)
    const path = `M ${sx} ${sy} C ${sx + bend} ${sy}, ${tx - bend} ${ty}, ${tx} ${ty}`
    return [{ key: source.dataset.arrowKey!, path, fresh: source.dataset.fresh === "true" }]
  })
}

/**
 * Meria šípky zo skutočných polôh a obnovuje ich po zmene stavu, veľkosti,
 * po načítaní písma a pri posúvaní.
 */
export function useArrows(root: RefObject<HTMLDivElement | null>, state: unknown): Arrow[] {
  const [arrows, setArrows] = useState<Arrow[]>([])
  useLayoutEffect(() => {
    const element = root.current
    if (!element) return
    let alive = true
    const update = () => {
      if (!alive) return
      const next = measure(element)
      setArrows((old) => (JSON.stringify(old) === JSON.stringify(next) ? old : next))
    }
    update()
    const observer = new ResizeObserver(update)
    observer.observe(element)
    element.querySelectorAll("[data-card], [data-arrow-to]").forEach((node) => observer.observe(node))
    void document.fonts?.ready.then(update)
    window.addEventListener("scroll", update, { capture: true, passive: true })
    return () => {
      alive = false
      observer.disconnect()
      window.removeEventListener("scroll", update, { capture: true })
    }
  }, [root, state])
  return arrows
}
