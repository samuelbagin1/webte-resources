"use client"

import { useEffect, useRef, useState } from "react"

import type { SandboxClient } from "@/lib/sandbox/client"

/** Menšie zmenšenie by zhoršilo čitateľnosť; zvyšok sa v náhľade posúva. */
export const MIN_SCALE = 0.6

/** Mierka náhľadu: `1`, kým sa obsah zmestí do šírky `available`. */
export function fitScale(available: number, needed: number): number {
  if (available <= 0 || needed <= available) return 1
  return Math.max(MIN_SCALE, available / needed)
}

/**
 * Zmenší široký náhľad na šírku panela. Iframe dostane väčšiu šírku a CSS
 * `transform: scale()`, takže rozloženie aj merania vnútri ostávajú v
 * skutočných px. `box` je obal s pevnou veľkosťou, `avail` jeho šírka.
 */
export function useFitPreview(client: SandboxClient) {
  const box = useRef<HTMLDivElement>(null)
  const [avail, setAvail] = useState(0)
  const [needed, setNeeded] = useState(0)

  useEffect(() => {
    const el = box.current
    if (!el || typeof ResizeObserver === "undefined") return
    const observer = new ResizeObserver(() => setAvail(el.clientWidth))
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  useEffect(
    () =>
      client.on((e) => {
        if (e.type === "size") setNeeded(e.w)
      }),
    [client]
  )

  // Iframe má okraj 1 px z každej strany.
  return { box, avail, scale: fitScale(avail - 2, needed) }
}
