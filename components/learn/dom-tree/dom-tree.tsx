"use client"

import { useLayoutEffect, useRef, useState } from "react"

import { Button } from "@/components/ui/button"
import { isWhitespace } from "@/lib/dom/labels"
import type { DomSnapshot } from "@/lib/dom/types"

import { DomForest, type DomForestProps } from "./dom-forest"

function revealNode(viewport: HTMLDivElement, id?: string | null) {
  const node = Array.from(viewport.querySelectorAll<HTMLElement>("[data-dom-node]")).find((item) => item.dataset.domNode === id)
  if (!node) return
  const frame = viewport.getBoundingClientRect()
  const box = node.getBoundingClientRect()
  if (box.top < frame.top || box.bottom > frame.bottom) {
    viewport.scrollTop += box.top - frame.top - (frame.height - box.height) / 2
  }
}

function useRevealNode(compact: boolean, graph: boolean, snapshot: DomSnapshot, target?: string | null) {
  const viewport = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const area = viewport.current
    if (!compact || !area) return
    const reveal = () => { if (area.clientHeight) revealNode(area, target) }
    reveal()
    const observer = new ResizeObserver(reveal)
    observer.observe(area)
    return () => observer.disconnect()
  }, [compact, graph, snapshot, target])
  return viewport
}

function focusTarget(snapshot: DomSnapshot, { current, changed, matches }: Omit<DomForestProps, "nodes">) {
  return current ?? changed?.find((id) => snapshot.nodes.some((node) => node.id === id)) ?? matches?.[0]
}

/** Strom a graf nad tou istou snímkou, vrátane uzlov držaných mimo dokumentu. */
export function DomTree({ snapshot, initialGraph = false, compact = false, ...props }: Omit<DomForestProps, "nodes"> & {
  snapshot: DomSnapshot
  initialGraph?: boolean
  compact?: boolean
}) {
  const [graph, setGraph] = useState(initialGraph)
  const viewport = useRevealNode(compact, graph, snapshot, focusTarget(snapshot, props))
  const whitespace = snapshot.nodes.filter(isWhitespace).length
  return (
    <section aria-label="Strom DOM" className="flex min-w-0 flex-col gap-1.5 rounded-xl border bg-card p-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-medium">Strom DOM</h3>
        <div className="flex gap-1" role="group" aria-label="Zobrazenie DOM">
          <Button size="sm" variant={graph ? "outline" : "secondary"} aria-pressed={!graph} onClick={() => setGraph(false)}>Strom</Button>
          <Button size="sm" variant={graph ? "secondary" : "outline"} aria-pressed={graph} onClick={() => setGraph(true)}>Graf</Button>
        </div>
      </div>
      <p className="text-xs text-muted-foreground">Textové uzly s bielymi znakmi: {whitespace}</p>
      <div ref={viewport} data-dom-tree-viewport className={compact ? "h-32 overflow-auto p-0.5" : undefined}>
        <DomForest nodes={snapshot.nodes} graph={graph} {...props} />
        {snapshot.nodes.some((node) => !node.connected) && (
          <section aria-label="Mimo stromu" className="rounded-lg border border-dashed p-2">
            <h4 className="mb-2 text-sm font-medium">Mimo stromu</h4>
            <DomForest nodes={snapshot.nodes} graph={graph} detached {...props} />
          </section>
        )}
      </div>
    </section>
  )
}
