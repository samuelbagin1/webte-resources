import { Meter } from "@ui-sdk/react/meter"

import { AREA_NAMES, AREAS, DEMO_PREFIX, type DemoArea, type DemoEntry, type DemoSnapshot } from "@/lib/storage/demo"
import { cn } from "@/lib/utils"

/** Pokus o zápis väčší než limit. */
export type StorageAttempt = { label: string; bytes: number; limit: number }

/** Props prehliadača úložísk. */
export type StorageInspectorProps = {
  /** Záznamy s predponou ukážok. */
  snapshot: DemoSnapshot
  /** Stav pred krokom, voči nemu sa označia zmeny. */
  previous?: DemoSnapshot
  /** Sekundy do expirácie cookies podľa názvu. */
  expires?: Record<string, number>
  /** Cookies s expiráciou; po vypršaní ostanú označené ako odstránené. */
  expiring?: DemoEntry[]
  attempt?: StorageAttempt
}

const LIFETIME: Record<DemoArea, string> = {
  local: "ostáva aj po zatvorení",
  session: "iba tento tab",
  cookies: "posiela sa na server",
}

type Row = DemoEntry & { mark: "" | "+" | "~" | "−" }

function rowsOf(entries: DemoEntry[], previous: DemoEntry[] | undefined): Row[] {
  if (!previous) return entries.map((e) => ({ ...e, mark: "" }))
  const old = new Map(previous.map((e) => [e.key, e.value]))
  const now = new Set(entries.map((e) => e.key))
  const current: Row[] = entries.map((e) => ({
    ...e,
    mark: !old.has(e.key) ? "+" : old.get(e.key) !== e.value ? "~" : "",
  }))
  const gone: Row[] = previous.filter((e) => !now.has(e.key)).map((e) => ({ ...e, mark: "−" }))
  return [...current, ...gone]
}

const MARK_TEXT = { "": "", "+": "nový", "~": "zmenený", "−": "odstránený" }

function EntryRow({ row, expires }: { row: Row; expires?: number }) {
  return (
    <tr data-key={row.key} data-mark={row.mark} className={cn("border-t align-top", row.mark === "+" && "bg-diff-added", row.mark === "~" && "bg-diff-changed", row.mark === "−" && "bg-diff-removed line-through")}>
      <th scope="row" className="py-0.5 pr-2 text-left font-mono font-normal wrap-anywhere">
        {row.mark && (
          <>
            <span aria-hidden>{row.mark} </span>
            <span className="sr-only">{MARK_TEXT[row.mark]} </span>
          </>
        )}
        {row.key}
      </th>
      <td className="py-0.5 pr-2 font-mono wrap-anywhere">
        {row.value}
        {expires !== undefined && row.mark !== "−" && (
          <span className="block font-sans font-semibold">vyprší o {expires} s</span>
        )}
      </td>
      <td className="py-0.5 text-right tabular-nums">{row.size}</td>
    </tr>
  )
}

function Area({ area, rows, expires }: { area: DemoArea; rows: Row[]; expires?: Record<string, number> }) {
  const unit = area === "cookies" ? "B" : "UTF-16"
  return (
    <section aria-label={AREA_NAMES[area]} className="rounded-lg border bg-card px-2 py-1">
      <h3 className="flex flex-wrap items-baseline gap-x-2 font-semibold">
        {AREA_NAMES[area]}
        <span className="font-normal text-muted-foreground">{LIFETIME[area]}</span>
      </h3>
      {rows.length === 0 ? (
        <p className="text-muted-foreground">prázdne</p>
      ) : (
        <table className="w-full table-fixed">
          <thead className="sr-only">
            <tr>
              <th scope="col">kľúč</th>
              <th scope="col">hodnota</th>
              <th scope="col">veľkosť ({unit})</th>
            </tr>
          </thead>
          <colgroup>
            <col className="w-[46%]" />
            <col />
            <col className="w-14" />
          </colgroup>
          <tbody>
            {rows.map((row) => (
              <EntryRow key={row.key} row={row} expires={area === "cookies" ? expires?.[row.key] : undefined} />
            ))}
          </tbody>
        </table>
      )}
    </section>
  )
}

function Attempt({ label, bytes, limit }: StorageAttempt) {
  const width = (value: number) => `${(value / Math.max(bytes, limit)) * 100}%`
  return (
    <section aria-label="Limit cookie" className="rounded-lg border border-destructive bg-card px-2 py-1">
      <p className="font-semibold">✗ {label}: zahodená</p>
      {[
        { name: "pokus", value: bytes, className: "bg-destructive" },
        { name: "limit", value: limit, className: "bg-primary" },
      ].map((bar) => (
        <div key={bar.name} className="grid grid-cols-[3rem_1fr_4.5rem] items-center gap-2">
          <span>{bar.name}</span>
          <Meter value={bar.value} min={0} max={Math.max(bytes, limit)} aria-label={`${bar.name} v bajtoch`} className="block h-2 overflow-hidden rounded-full border border-input">
            <span className={cn("block h-full", bar.className)} style={{ width: width(bar.value) }} />
          </Meter>
          <span className="text-right tabular-nums">{bar.value} B</span>
        </div>
      ))}
    </section>
  )
}

function withExpired(rows: Row[], expiring: DemoEntry[] = []): Row[] {
  const shown = new Set(rows.map((row) => row.key))
  return [...rows, ...expiring.filter((e) => !shown.has(e.key)).map((e): Row => ({ ...e, mark: "−" }))]
}

/** Tri úložiská v tabuľkách; ukazuje iba záznamy s predponou `webte-demo:`. */
export function StorageInspector({ snapshot, previous, expires, expiring, attempt }: StorageInspectorProps) {
  return (
    <section aria-label="Úložiská prehliadača" className="flex min-w-0 flex-col gap-1.5 rounded-xl border bg-muted/30 p-2 text-xs leading-5">
      <p className="text-muted-foreground">
        Skutočné úložisko, iba kľúče <code className="font-mono">{DEMO_PREFIX}</code>. Veľkosť: jednotky UTF-16, pri cookie bajty.
      </p>
      {attempt && <Attempt {...attempt} />}
      {AREAS.map((area) => {
        const rows = rowsOf(snapshot[area], previous?.[area])
        return (
          <Area key={area} area={area} rows={area === "cookies" ? withExpired(rows, expiring) : rows} expires={expires} />
        )
      })}
    </section>
  )
}
