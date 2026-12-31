"use client"

import { Ear } from "lucide-react"

import { domLabel } from "@/lib/dom/labels"
import type { DomEventTrace, DomSnapshot } from "@/lib/dom/types"

import { useEventPulse } from "./use-event-pulse"

const phases: Record<number, { name: string; direction: string; tone: string }> = {
  1: { name: "Zachytávanie", direction: "↓", tone: "border-css" },
  2: { name: "Cieľ", direction: "●", tone: "border-dom" },
  3: { name: "Bublanie", direction: "↑", tone: "border-html" },
}

const SHELL = new Set(["window", "#document", "<html>", "<body>"])

/** Koľko vonkajších stupňov cesty (okno, dokument, `html`, `body`) nemá volanie a zmestí sa do jedného rámika. */
function quietShell({ path, visits }: DomEventTrace) {
  const loud = path.findLastIndex((name, index) => !SHELL.has(name) || visits.some((visit) => visit.pathIndex === index))
  return path.length - 1 - loud
}

function AncestorBox({ event, index }: { event: DomEventTrace; index: number }) {
  const visits = event.visits.flatMap((visit, order) => visit.pathIndex === index
    ? [{ ...phases[visit.phase], order }] : [])
  return (
    <div data-event-box={event.path[index]} className="min-w-0 rounded-md border border-input/60 bg-card pl-2">
      <div data-event-level={index} className="flex min-h-5 flex-wrap items-center gap-x-1 rounded-sm pl-3 pr-1 text-xs">
        <code className="wrap-anywhere">{event.path[index]}</code>
        {visits.map(({ direction, tone, name, order }) => (
          <span key={order} title={name} className={`rounded border px-1 text-[0.6875rem] leading-4 ${tone}`}>
            {direction} {order + 1}
          </span>
        ))}
      </div>
      {index > 0 && <AncestorBox event={event} index={index - 1} />}
    </div>
  )
}

/** Zobrazí vnorenú cestu, registrovaných poslucháčov a textové poradie volaní. */
export function EventPath({ event, nodes }: Pick<DomSnapshot, "event" | "nodes">) {
  const diagram = useEventPulse(event)
  const listeners = nodes.filter((node) => node.listeners)
  const quiet = event ? quietShell(event) : 0
  return (
    <section aria-label="Cesta udalosti" className="min-w-0 space-y-1 rounded-lg border p-2">
      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
        <h3 className="text-sm font-medium">Cesta udalosti</h3>
        {listeners.map((node) => <span key={node.id} className="inline-flex max-w-full items-center gap-1 rounded border px-1 text-xs">
          <Ear size={12} aria-hidden="true" /><code className="wrap-anywhere">{domLabel(node)}</code>
          <span aria-label={`Počet poslucháčov: ${node.listeners}`}>{node.listeners}</span>
        </span>)}
      </div>
      {event ? <>
        <div ref={diagram} aria-hidden="true" className="relative min-w-0">
          {quiet > 0 && <p className="px-1 pb-0.5 text-xs text-muted-foreground"><code>{event.path.slice(-quiet).reverse().join(" › ")}</code></p>}
          <AncestorBox event={event} index={event.path.length - 1 - quiet} />
          <span data-event-pulse className="pointer-events-none absolute top-0 left-0 size-2 rounded-full opacity-0 motion-reduce:hidden" />
        </div>
        <p aria-hidden="true" className="text-xs text-muted-foreground">↓ Zachytávanie · ● Cieľ · ↑ Bublanie</p>
        <ol role="list" aria-label="Poradie volaní" className="sr-only">
          {event.visits.map(({ currentTarget, phase }, index) => (
            <li key={index}>{index + 1}. {phases[phase]?.name} <code>{currentTarget}</code></li>
          ))}
        </ol>
      </> : <p className="text-xs text-muted-foreground">Zatiaľ bez zaznamenanej udalosti.</p>}
    </section>
  )
}
