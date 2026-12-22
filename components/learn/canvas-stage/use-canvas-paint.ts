"use client"

import { useEffect, useLayoutEffect, useState, useSyncExternalStore, type RefObject } from "react"

import { runCanvas } from "@/lib/canvas/run"
import type { CanvasSize } from "@/lib/canvas/types"

function subscribeDensity(onChange: () => void) {
  const query = window.matchMedia?.(`(resolution: ${window.devicePixelRatio}dppx)`)
  query?.addEventListener("change", onChange)
  window.addEventListener("resize", onChange)
  return () => {
    query?.removeEventListener("change", onChange)
    window.removeEventListener("resize", onChange)
  }
}

/** `devicePixelRatio`, ktorý sa mení aj pri priblížení a presune na iný displej. */
function useDensity() {
  return useSyncExternalStore(subscribeDensity, () => window.devicePixelRatio || 1, () => 1)
}

/** Zobrazená šírka prvku v CSS pixeloch; `0`, kým je skrytý. */
function useWidth(target: RefObject<Element | null>) {
  const [width, setWidth] = useState(0)
  useEffect(() => {
    const element = target.current
    if (!element || typeof ResizeObserver === "undefined") return
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width))
    observer.observe(element)
    return () => observer.disconnect()
  }, [target])
  return width
}

/** Nastaví bitmapu podľa zobrazenej šírky a hustoty a vykoná kód. */
function paint(element: HTMLCanvasElement, code: string, size: CanvasSize, shown: number, density: number) {
  element.width = Math.round(shown * density)
  element.height = Math.round((shown * density * size.height) / size.width)
  const ctx = element.getContext("2d")
  if (!ctx) return
  ctx.setTransform(element.width / size.width, 0, 0, element.height / size.height, 0, 0)
  runCanvas(code, size, ctx)
}

/**
 * Prekreslí plátno od nuly: nastavenie `width` a `height` vynuluje stav aj
 * pixely, potom sa nastaví mierka displeja a vykoná kód. Výsledok preto závisí
 * iba od kódu a veľkosti, nie od predošlých krokov.
 */
export function useCanvasPaint(
  canvas: RefObject<HTMLCanvasElement | null>,
  code: string,
  size: CanvasSize
) {
  const width = useWidth(canvas)
  const density = useDensity()
  useLayoutEffect(() => {
    if (canvas.current) paint(canvas.current, code, size, width || size.width, density)
  }, [canvas, code, size, width, density])
}
