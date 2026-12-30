"use client"

import { useEffect, useRef } from "react"

import type { CompareSide } from "@/lib/scenario/compare"

import { mount, SIZE } from "./mount"

/** Props jednej plochy. */
export type SurfaceProps = {
  label: string
  side: CompareSide
}

/** Plocha 400 × 240; v užšom priestore sa celá zmenší cez `transform`, takže zobrazený kód platí bez zmeny. */
export function Surface({ label, side }: SurfaceProps) {
  const host = useRef<HTMLDivElement>(null)
  const clip = useRef<HTMLDivElement>(null)
  const view = useRef<HTMLElement>(null)
  const { html, code } = side

  useEffect(() => {
    view.current!.textContent = mount(host.current!, { html, code })
  }, [html, code])

  useEffect(() => {
    const box = clip.current!
    const fit = () => {
      // Skrytá mobilná záložka má šírku 0.
      if (box.clientWidth) host.current!.style.transform = `scale(${box.clientWidth / SIZE.width})`
    }
    fit()
    const observer = new ResizeObserver(fit)
    observer.observe(box)
    return () => observer.disconnect()
  }, [])

  return (
    <div className="flex w-full max-w-[402px] min-w-0 flex-col gap-1.5 justify-self-center">
      <p className="text-center font-mono text-xs text-muted-foreground">{label}</p>
      <div className="overflow-hidden rounded-lg border bg-white text-black">
        <div ref={clip} className="aspect-[5/3] overflow-hidden">
          <div ref={host} className="origin-top-left" style={SIZE} />
        </div>
      </div>
      <p className="text-center font-mono text-xs wrap-anywhere">
        V DOM: <span ref={view} data-slot="dom-view" />
      </p>
    </div>
  )
}
