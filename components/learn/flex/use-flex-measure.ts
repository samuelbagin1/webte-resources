"use client"

import { useEffect, useRef, useState } from "react"

import type { FlexMeasure } from "@/lib/css/flex-items"

function measure(list: HTMLElement): FlexMeasure {
  const items = [...list.children] as HTMLElement[]
  return {
    inner: list.clientWidth,
    widths: items.map((item) => Math.round(item.getBoundingClientRect().width)),
    rows: new Set(items.map((item) => item.offsetTop)).size,
    overflow: list.scrollWidth > list.clientWidth + 1,
  }
}

/** Skutočné šírky položiek; premeria ich po každej zmene veľkosti. */
export function useFlexMeasure(initial: FlexMeasure) {
  const ref = useRef<HTMLDivElement>(null)
  const [state, setState] = useState(initial)

  useEffect(() => {
    const list = ref.current
    if (!list) return
    const observer = new ResizeObserver(() => {
      const next = measure(list)
      setState((prev) =>
        JSON.stringify(prev) === JSON.stringify(next) ? prev : next
      )
    })
    for (const el of [list, ...list.children]) observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return [ref, state] as const
}
