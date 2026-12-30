"use client"

import { useEffect, useRef, useState } from "react"

import { inheritArrows, type InheritArrow, type RowEnd } from "@/lib/css/inherit-arrows"

/** Zmeria riadky stromu (`data-node`) a vráti šípky dedenia; po zmene veľkosti ich prepočíta. */
export function useInheritArrows(inherited: readonly string[]) {
  const root = useRef<HTMLUListElement>(null)
  const [arrows, setArrows] = useState<InheritArrow[]>([])
  const key = inherited.join("|")

  useEffect(() => {
    const node = root.current
    if (!node) return
    const measure = () => {
      const box = node.getBoundingClientRect()
      const rows = new Map<string, RowEnd>()
      node.querySelectorAll<HTMLElement>("[data-node]").forEach((row) => {
        const r = row.getBoundingClientRect()
        rows.set(row.dataset.node!, {
          right: r.right - box.left + node.scrollLeft,
          middle: r.top + r.height / 2 - box.top + node.scrollTop,
        })
      })
      const edge = Math.max(0, ...[...rows.values()].map((r) => r.right))
      const paths = key ? key.split("|") : []
      setArrows(inheritArrows(paths, rows, edge))
    }
    measure()
    if (typeof ResizeObserver === "undefined") return
    const observer = new ResizeObserver(measure)
    observer.observe(node)
    return () => observer.disconnect()
  }, [key])

  return { root, arrows }
}
