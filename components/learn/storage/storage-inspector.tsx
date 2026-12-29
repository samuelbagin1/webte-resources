import { ClockIcon, CookieIcon, HardDriveIcon, PanelTopIcon } from "lucide-react"
import type { ReactNode } from "react"

import { Badge } from "@/components/ui/badge"
import { AREA_NAMES, AREAS, DEMO_PREFIX, shortKey, type DemoArea, type DemoEntry, type DemoSnapshot } from "@/lib/storage/demo"
import { cn } from "@/lib/utils"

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
  /** Zobrazené úložiská, predvolene všetky tri. */
  areas?: readonly DemoArea[]
}

/** Dve vlastnosti, ktorými sa úložiská líšia: životnosť a cesta na server. */
const FACTS: Record<DemoArea, string[]> = {
  local: ["ostáva aj po zatvorení prehliadača", "neposiela sa na server"],
  session: ["zmizne po zatvorení tabu", "neposiela sa na server"],
  cookies: ["ostáva do vypršania", "posiela sa na server"],
}
const ICONS = { local: HardDriveIcon, session: PanelTopIcon, cookies: CookieIcon }

type Row = DemoEntry & { mark: "" | "+" | "~" | "−"; expired?: boolean }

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

const MARK_TEXT = { "+": "nový", "~": "zmenený", "−": "odstránený" }
const COOKIE_TEXT = { "+": "nová", "~": "zmenená", "−": "odstránená" }
const MARK_STYLE = { "": "bg-background", "+": "bg-diff-added", "~": "bg-diff-changed", "−": "border-dashed bg-diff-removed" }

function Field({ label, removed, children }: { label: string; removed: boolean; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className={cn("font-mono text-sm wrap-anywhere", removed && "line-through")}>{children}</dd>
    </div>
  )
}

/** Čo sa so záznamom v kroku stalo a kedy cookie vyprší. */
function States({ row, cookie, expires }: { row: Row; cookie: boolean; expires?: number }) {
  const state = row.expired ? "vypršala" : row.mark && (cookie ? COOKIE_TEXT : MARK_TEXT)[row.mark]
  if (!state && expires === undefined) return null
  return (
    <p className="flex shrink-0 flex-wrap gap-1">
      {state && (
        <Badge variant="outline" className="bg-background">
          {state}
        </Badge>
      )}
      {expires !== undefined && (
        <Badge variant="outline" className="bg-background">
          <ClockIcon aria-hidden />
          vyprší o {expires} s
        </Badge>
      )}
    </p>
  )
}

/** Jeden záznam ako karta: kľúč, hodnota a čo sa s ním v kroku stalo. */
function Entry({ row, area, expires }: { row: Row; area: DemoArea; expires?: number }) {
  const cookie = area === "cookies"
  const removed = row.mark === "−"
  return (
    <li data-key={row.key} data-mark={row.mark} className={cn("flex min-w-0 flex-col gap-1.5 rounded-lg border p-2 sm:flex-row sm:items-center", MARK_STYLE[row.mark])}>
      <dl className="grid min-w-0 flex-1 gap-x-3 gap-y-1 sm:grid-cols-[13.5rem_1fr]">
        <Field label={cookie ? "názov" : "kľúč"} removed={removed}>
          <span className="text-muted-foreground">{DEMO_PREFIX}</span>
          {shortKey(row.key)}
        </Field>
        <Field label="hodnota" removed={removed}>
          {cookie ? row.value : `"${row.value}"`}
        </Field>
      </dl>
      <States row={row} cookie={cookie} expires={removed ? undefined : expires} />
    </li>
  )
}

type AreaProps = { area: DemoArea; rows: Row[]; expires?: Record<string, number> }

function Area({ area, rows, expires }: AreaProps) {
  const Icon = ICONS[area]
  return (
    <section aria-label={AREA_NAMES[area]} className="flex min-w-0 flex-col gap-2 rounded-xl border bg-card p-3">
      <div className="flex min-w-0 items-center gap-2">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-lg border bg-muted">
          <Icon aria-hidden className="size-4" />
        </span>
        <div className="min-w-0">
          <h3 className="font-mono text-sm font-semibold">{AREA_NAMES[area]}</h3>
          <p className="text-muted-foreground">{FACTS[area].join(" · ")}</p>
        </div>
      </div>
      {rows.length === 0 ? (
        <p className="rounded-lg border border-dashed p-2 text-muted-foreground">prázdne</p>
      ) : (
        <ul className="flex flex-col gap-1.5">
          {rows.map((row) => (
            <Entry key={row.key} row={row} area={area} expires={area === "cookies" ? expires?.[row.key] : undefined} />
          ))}
        </ul>
      )}
    </section>
  )
}

function withExpired(rows: Row[], expiring: DemoEntry[] = []): Row[] {
  const live = new Set(rows.filter((row) => row.mark !== "−").map((row) => row.key))
  const expired = expiring.filter((e) => !live.has(e.key))
  const names = new Set(expired.map((e) => e.key))
  return [...rows.filter((row) => !names.has(row.key)), ...expired.map((e): Row => ({ ...e, mark: "−", expired: true }))]
}

/** Úložiská ako karty; ukazuje iba záznamy s predponou `webte-demo:`. */
export function StorageInspector({ snapshot, previous, expires, expiring, areas = AREAS }: StorageInspectorProps) {
  return (
    <section aria-label="Úložiská prehliadača" className="flex min-w-0 flex-col gap-2 text-xs leading-5">
      {areas.map((area) => {
        const rows = rowsOf(snapshot[area], previous?.[area])
        return (
          <Area key={area} area={area} rows={area === "cookies" ? withExpired(rows, expiring) : rows} expires={expires} />
        )
      })}
    </section>
  )
}
