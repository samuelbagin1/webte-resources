"use client"

import { useLayoutEffect, useState, type RefObject } from "react"

/** Jedna šípka v súradniciach kontajnera. */
export type Arrow = {
  key: string
  path: string
  fresh: boolean
  /** Šípka z nedosiahnuteľného objektu (čiarkovaná). */
  dashed?: boolean
}

/** Obdĺžnik prvku v súradniciach kontajnera. */
export type Box = { x: number; y: number; width: number; height: number }

/** Tvar šípky od odkazu `source` v karte `owner` ku karte `target`. */
export type Route = (ends: { source: Box; owner: Box; target: Box; nth: number }) => string

/** Poloha voči kontajneru z rozloženia, bez vplyvu animácií `transform`. */
function offsetIn(element: HTMLElement, root: HTMLElement): Box {
  let x = 0
  let y = 0
  for (let node: HTMLElement | null = element; node && node !== root; node = node.offsetParent as HTMLElement | null) {
    x += node.offsetLeft
    y += node.offsetTop
  }
  return { x, y, width: element.offsetWidth, height: element.offsetHeight }
}

/** Predvolený tvar: z pravého okraja odkazu do ľavého okraja karty. */
const sideRoute: Route = ({ source, target, nth }) => {
  const sx = source.x + source.width
  const sy = source.y + source.height / 2
  const tx = target.x - 1
  // Každý ďalší odkaz na tú istú kartu končí nižšie, aby boli vidieť obe šípky.
  const ty = target.y + Math.min(target.height - 6, 11 + nth * 11)
  const bend = Math.max(10, (tx - sx) / 2)
  return `M ${sx} ${sy} C ${sx + bend} ${sy}, ${tx - bend} ${ty}, ${tx} ${ty}`
}

/** Šípky od prvkov `[data-arrow-to]` ku karte `[data-card]`. */
function measure(root: HTMLElement, route: Route): Arrow[] {
  const sources = [...root.querySelectorAll<HTMLElement>("[data-arrow-to]")]
  const used = new Map<string, number>()
  return sources.flatMap((element) => {
    const id = element.dataset.arrowTo!
    const card = root.querySelector<HTMLElement>(`[data-card="${id}"]`)
    if (!card) return []
    const nth = used.get(id) ?? 0
    used.set(id, nth + 1)
    const source = offsetIn(element, root)
    const holder = element.closest<HTMLElement>("[data-card]")
    const owner = holder ? offsetIn(holder, root) : source
    const path = route({ source, owner, target: offsetIn(card, root), nth })
    const { arrowKey, fresh, dashed } = element.dataset
    return [{ key: arrowKey!, path, fresh: fresh === "true", dashed: dashed === "true" }]
  })
}

/**
 * Meria šípky zo skutočných polôh a obnovuje ich po zmene stavu, veľkosti,
 * po načítaní písma a pri posúvaní.
 */
export function useArrows(
  root: RefObject<HTMLDivElement | null>,
  state: unknown,
  route: Route = sideRoute
): Arrow[] {
  const [arrows, setArrows] = useState<Arrow[]>([])
  useLayoutEffect(() => {
    const element = root.current
    if (!element) return
    let alive = true
    const update = () => {
      if (!alive) return
      const next = measure(element, route)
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
  }, [root, state, route])
  return arrows
}
