"use client"

import { useState } from "react"

import { Button } from "@/components/ui/button"
import { POINT_COUNTS } from "@/lib/perf/points"

import { FpsMeter } from "../fps-meter/fps-meter"
import { useBenchmark, type BenchResult } from "./use-benchmark"

const NAME = { svg: "SVG", canvas: "canvas" }
/** Medzera po tisícoch; `sk-SK` štvorciferné čísla nezoskupuje. */
const count = (n: number) => String(n).replace(/\B(?=(\d{3})+$)/g, "\u00a0")

function Results({ results }: { results: BenchResult[] }) {
  return (
    <ul aria-label="Namerané hodnoty" aria-live="polite" className="flex flex-col gap-1 font-mono text-sm">
      {results.map((r) => (
        <li key={r.kind}>
          {NAME[r.kind]}, {count(r.count)} bodov: {r.fps} FPS, najdlhší rozostup snímok {r.longest} ms
        </li>
      ))}
    </ul>
  )
}

/**
 * Meranie v tomto prehliadači: rovnaké body sa prekresľujú v SVG a potom na
 * canvase. Spúšťa sa tlačidlom, má hornú hranicu bodov aj času a skončí sa pri
 * odchode zo stránky.
 */
export function PointsBenchmark() {
  const [points, setPoints] = useState<number>(POINT_COUNTS[1])
  const { host, running, results, frames, start, stop } = useBenchmark(points)
  return (
    <section aria-label="Meranie bodov" data-slot="points-benchmark" className="my-4 flex min-w-0 flex-col gap-3 rounded-xl border bg-card p-3">
      <div role="group" aria-label="Počet bodov" className="flex flex-wrap items-center gap-2">
        {POINT_COUNTS.map((n) => (
          <Button key={n} type="button" size="sm" disabled={!!running} aria-pressed={n === points}
            variant={n === points ? "secondary" : "outline"} onClick={() => setPoints(n)}>
            {n === points && <span aria-hidden>✓ </span>}
            {count(n)}
          </Button>
        ))}
        <Button type="button" size="sm" onClick={running ? stop : start}>
          {running ? "Zastaviť" : "Spustiť meranie"}
        </Button>
      </div>
      <p role="status" className="text-sm text-muted-foreground">
        {running ? `Meria sa ${NAME[running]}…` : "Meranie nebeží."}
      </p>
      <div ref={host} aria-hidden className="max-w-md overflow-hidden rounded-lg bg-white text-black empty:hidden" />
      {running && <FpsMeter samples={frames.samples} longest={frames.longest} />}
      <Results results={results} />
    </section>
  )
}
