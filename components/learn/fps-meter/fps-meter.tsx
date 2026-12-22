import { Meter } from "@ui-sdk/react/meter"

import { FRAME_WINDOW, HISTORY } from "@/lib/perf/frames"
import { cn } from "@/lib/utils"

/** Props merača plynulosti. */
export type FpsMeterProps = {
  /** FPS po oknách, najnovšie na konci. */
  samples: readonly number[]
  /** Najdlhší rozostup dvoch snímok v ms. */
  longest: number
  paused?: boolean
}

const FULL = 60

/** Aktuálne FPS, pás a história okien; okno bez snímok je označené `✕`. */
export function FpsMeter({ samples, longest, paused }: FpsMeterProps) {
  const fps = samples.at(-1)
  const value = Math.min(fps ?? 0, FULL)
  return (
    <div className="flex min-w-0 flex-col gap-1.5 rounded-lg border bg-card p-2" data-paused={!!paused}>
      <p className="flex flex-wrap items-baseline justify-between gap-2">
        <span className="font-mono text-2xl font-semibold tabular-nums">
          {fps ?? "–"} <span className="text-sm">FPS</span>
        </span>
        <span className="text-xs text-muted-foreground">
          {paused ? "meranie pozastavené" : `najdlhší rozostup snímok: ${Math.round(longest)} ms`}
        </span>
      </p>
      <Meter value={value} min={0} max={FULL} aria-label="Snímky za sekundu" className="h-2 overflow-hidden rounded-full border border-input">
        <div className="h-full bg-primary" style={{ width: `${(value / FULL) * 100}%` }} />
      </Meter>
      <div aria-hidden className="flex h-12 items-end gap-px border-b">
        {Array.from({ length: HISTORY }, (_, i) => samples[samples.length - HISTORY + i]).map((sample, i) => (
          <span
            key={i}
            className={cn("flex min-w-0 flex-1 items-end justify-center", sample === 0 && "h-full bg-diff-removed text-[0.625rem] font-bold")}
            style={sample ? { height: `${(Math.min(sample, FULL) / FULL) * 100}%` } : undefined}
          >
            {sample ? <span className="h-full w-full bg-primary" /> : sample === 0 ? "✕" : null}
          </span>
        ))}
      </div>
      <p className="text-xs text-muted-foreground">
        Stĺpec je {FRAME_WINDOW} ms, <span aria-hidden>✕</span> znamená 0 FPS.
      </p>
    </div>
  )
}
