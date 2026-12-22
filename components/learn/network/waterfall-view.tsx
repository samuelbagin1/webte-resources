"use client"

import {
  Waterfall,
  WaterfallAxis,
  WaterfallBar,
  WaterfallColumnHeader,
  WaterfallHeaderRow,
  WaterfallRow,
  WaterfallRowHeader,
} from "@ui-sdk/react/waterfall"

import type { NetworkTiming } from "@/lib/network/trace"
import styles from "./waterfall-view.module.css"

/** Props časovej osi. Všetky časové údaje sú v milisekundách. */
export type WaterfallViewProps = {
  timings: readonly NetworkTiming[]
  /** Pevná mierka pri postupnom odhaľovaní prenosov. */
  end?: number
  selectedId?: string
  onSelect?: (id: string) => void
}

const PHASE = {
  waiting: "Čaká",
  downloading: "Sťahuje sa",
  complete: "Dokončená",
  failed: "Zlyhala",
} as const

function summary(row: NetworkTiming) {
  const end = row.start + row.waiting + row.downloading
  return `${row.start}–${end} ms · čakanie ${row.waiting} ms · sťahovanie ${row.downloading} ms`
}

function TimingRow({ row }: { row: NetworkTiming }) {
  const { request, phase, status, failure, dependency } = row
  const duration = row.waiting + row.downloading
  const waiting = duration === 0 ? 0 : (row.waiting / duration) * 100
  return (
    <WaterfallRow value={row.id} className={styles.row}>
      <WaterfallRowHeader className="min-w-0 space-y-0.5">
        <div className="font-mono font-medium wrap-anywhere">
          {request.method} {request.path}
          {status ? ` · ${status}` : ""}
        </div>
        <div className="text-muted-foreground">
          {failure ?? PHASE[phase]} · {summary(row)}
        </div>
        {dependency && (
          <div className="wrap-anywhere text-muted-foreground">
            {dependency.reason} · {dependency.path} · {dependency.at} ms
          </div>
        )}
      </WaterfallRowHeader>
      <WaterfallBar className={styles.track}>
        <span aria-hidden className={styles.bar}>
          <span className={styles.waiting} style={{ width: `${waiting}%` }} />
          <span className={styles.download} />
        </span>
      </WaterfallBar>
    </WaterfallRow>
  )
}

function Legend() {
  return (
    <div className="mb-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground">
      <span>
        <span aria-hidden className={styles.swatchWait} />
        Čakanie
      </span>
      <span>
        <span aria-hidden className={styles.swatchDownload} />
        Sťahovanie
      </span>
    </div>
  )
}

/** Čakanie (šrafovanie) a sťahovanie (plná výplň) na spoločnej osi UI SDK. */
export function WaterfallView({
  timings,
  end,
  selectedId,
  onSelect,
}: WaterfallViewProps) {
  const limit = Math.max(
    1,
    end ?? 0,
    ...timings.map((row) => row.start + row.waiting + row.downloading)
  )
  const items = timings.map((row) => ({
    value: row.id,
    label: `${row.request.method} ${row.request.path}`,
    start: row.start,
    duration: row.waiting + row.downloading,
  }))
  return (
    <div className="min-w-0 rounded-xl border bg-card p-3">
      <Legend />
      {timings.length ? (
        <Waterfall
          aria-label="Časová os požiadaviek"
          items={items}
          range={[0, limit]}
          value={selectedId ?? null}
          onValueChange={(id) => {
            if (id) onSelect?.(id)
          }}
          getBarLabel={(item) =>
            summary(timings.find((row) => row.id === item.value)!)
          }
        >
          <WaterfallHeaderRow className="px-2 pt-2 pb-1 text-xs">
            <WaterfallColumnHeader className="sr-only">
              Požiadavka
            </WaterfallColumnHeader>
            <WaterfallColumnHeader
              aria-label="Čas od začiatku v milisekundách"
              className={styles.axis}
            >
              <span className="sr-only">Čas</span>
              <WaterfallAxis maxTicks={4} />
            </WaterfallColumnHeader>
          </WaterfallHeaderRow>
          {timings.map((row) => (
            <TimingRow key={row.id} row={row} />
          ))}
        </Waterfall>
      ) : (
        <p className="text-sm text-muted-foreground">Zatiaľ bez požiadaviek.</p>
      )}
    </div>
  )
}
