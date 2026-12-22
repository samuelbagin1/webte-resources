"use client"

import { useState } from "react"

import { Button } from "@/components/ui/button"
import { Slider } from "@/components/ui/slider"
import type { FetchState } from "@/lib/scenario/model-states"
import type { NetworkTiming } from "@/lib/network/trace"

import { WaterfallView } from "../network/waterfall-view"

const PRESETS = [
  { label: "Bez oneskorenia", ms: 0 },
  { label: "200 ms", ms: 200 },
  { label: "Pomalé 3G", ms: 2000 },
]

/** Sťahovanie v modeli rastie s latenciou; chybová odpoveď je krátka. */
const downloadTime = (latency: number, status?: number) =>
  status === 404 ? 20 : 100 + Math.round(latency / 5)

function timingOf(state: FetchState, latency: number): NetworkTiming {
  const failed = state.promise === "rejected"
  return {
    id: "data",
    request: { method: "GET", path: state.url, headers: [] },
    start: 0,
    waiting: latency,
    downloading: failed ? 0 : downloadTime(latency, state.status),
    phase: failed ? "failed" : "complete",
    status: state.status,
    failure: failed ? "Spojenie zlyhalo" : undefined,
  }
}

/** Latencia modelu a časová os: čakanie na hlavičky a sťahovanie tela. */
export function FetchTiming({ state }: { state: FetchState }) {
  const [latency, setLatency] = useState(200)
  const timing = timingOf(state, latency)
  return (
    <section aria-label="Časovanie" className="flex min-w-0 flex-col gap-2 rounded-xl border bg-card p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-xs font-medium text-muted-foreground">Latencia v modeli: {latency} ms</h3>
        <div role="group" aria-label="Predvoľby latencie" className="flex flex-wrap gap-1">
          {PRESETS.map((p) => (
            <Button key={p.ms} size="sm" variant={p.ms === latency ? "secondary" : "outline"} aria-pressed={p.ms === latency} onClick={() => setLatency(p.ms)}>
              {p.label}
            </Button>
          ))}
        </div>
      </div>
      <Slider aria-label="Latencia v ms" min={0} max={3000} step={100} value={[latency]} onValueChange={(v) => setLatency(Array.isArray(v) ? v[0] : v)} />
      <p className="text-xs">
        Prvý <code>await</code> čaká {latency} ms na hlavičky
        {timing.phase === "failed" ? " a zamietne sa." : `, druhý ${timing.downloading} ms na telo.`}
      </p>
      <WaterfallView timings={[timing]} end={3700} />
    </section>
  )
}
