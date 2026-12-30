"use client"

import type { RefObject } from "react"

import { Button } from "@/components/ui/button"
import { formatCount, POINT_COUNTS, RUNS, verdict, type BenchResult, type Technology } from "@/lib/perf/points"
import { cn } from "@/lib/utils"

import { useBenchmark } from "./use-benchmark"

const NAME: Record<Technology, string> = { svg: "SVG", canvas: "Canvas" }
const KINDS = ["svg", "canvas"] as const

const resultOf = (results: BenchResult[], kind: Technology, count: number) =>
  results.find((r) => r.kind === kind && r.count === count)

/** Jedna plocha a jej aktuálne FPS. */
function Window({ kind, host, count, fps, active }: { kind: Technology; host: RefObject<HTMLDivElement | null>; count: number; fps: number | null; active: boolean }) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <p className="text-center font-mono text-xs text-muted-foreground">
        {NAME[kind]} · {formatCount(count)} bodov
      </p>
      <div aria-hidden ref={host} className={cn("aspect-[2/1] overflow-hidden rounded-lg border bg-white text-black", active && "outline-2 outline-offset-2 outline-primary")} />
      <p className="text-center font-mono text-2xl font-semibold tabular-nums">
        {fps ?? "–"} <span className="text-sm">FPS</span>
      </p>
    </div>
  )
}

/** Namerané FPS; riadky sú pripravené vopred, aby výsledky neposúvali stránku. */
function Results({ results }: { results: BenchResult[] }) {
  return (
    <table className="w-full border-collapse text-left text-sm">
      <caption className="sr-only">Namerané snímky za sekundu</caption>
      <thead className="bg-muted">
        <tr>
          <th scope="col" className="px-3 py-2">Počet bodov</th>
          {KINDS.map((kind) => (
            <th key={kind} scope="col" className="px-3 py-2">{NAME[kind]}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {POINT_COUNTS.map((count) => (
          <tr key={count} className="border-t">
            <th scope="row" className="px-3 py-2 tabular-nums">{formatCount(count)}</th>
            {KINDS.map((kind) => {
              const result = resultOf(results, kind, count)
              return (
                <td key={kind} className="px-3 py-2 font-mono tabular-nums">
                  {result ? `${result.fps} FPS` : "–"}
                </td>
              )
            })}
          </tr>
        ))}
      </tbody>
    </table>
  )
}

function statusText(turn: number | null, results: BenchResult[]) {
  if (turn === null) return verdict(results) ?? "Meranie nebeží."
  const { kind, count } = RUNS[turn]
  return `Meranie ${turn + 1} zo ${RUNS.length}: ${NAME[kind]}, ${formatCount(count)} bodov`
}

/**
 * Meranie v tomto prehliadači: pri každom počte bodov sa hýbe najprv SVG a potom
 * canvas, lebo naraz by sa navzájom spomaľovali. Spúšťa sa tlačidlom a skončí sa
 * pri odchode z obrazovky alebo zo stránky.
 */
export function PointsBenchmark() {
  const { section, hosts, turn, results, fps, countOf, start, stop } = useBenchmark()
  const active = turn === null ? null : RUNS[turn].kind
  return (
    <section ref={section} aria-label="Meranie bodov" data-slot="points-benchmark" className="my-4 flex min-w-0 flex-col gap-3 rounded-xl border bg-card p-3">
      <div className="flex min-h-10 flex-wrap items-center gap-x-3 gap-y-2">
        <Button type="button" size="sm" onClick={turn === null ? start : stop}>
          {turn === null ? "Spustiť animáciu" : "Zastaviť"}
        </Button>
        <p role="status" className="text-sm text-muted-foreground">{statusText(turn, results)}</p>
      </div>
      <div className="grid min-w-0 grid-cols-2 gap-3">
        {KINDS.map((kind) => {
          const count = countOf(kind)
          // Mimo svojho behu plocha ukazuje výsledok pre počet bodov, ktorý v nej ostal.
          const measured = turn === null ? null : (resultOf(results, kind, count)?.fps ?? null)
          return <Window key={kind} kind={kind} host={hosts[kind]} count={count} active={active === kind} fps={active === kind ? fps : measured} />
        })}
      </div>
      <Results results={results} />
    </section>
  )
}
