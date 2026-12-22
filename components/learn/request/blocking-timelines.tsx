import { Badge } from "@/components/ui/badge"
import type { BlockingState } from "@/lib/scenario/model-states"
import { cn } from "@/lib/utils"

/** Props dvoch časových osí. */
export type BlockingTimelinesProps = { state: BlockingState }

const END = 800
const RESPONSE = 600
const CLICK = 200

type Segment = { from: number; to: number; text: string; tone: "wait" | "busy" | "run" }
type Lane = { name: string; segments: Segment[] }

const NET: Lane = { name: "Sieť", segments: [{ from: 0, to: RESPONSE, text: "čaká", tone: "wait" }] }

const SIDES: Record<BlockingState["side"], { title: string; lanes: Lane[]; handled: number }> = {
  sync: {
    title: "Synchrónne XHR",
    handled: RESPONSE,
    lanes: [NET, { name: "Hlavné vlákno", segments: [{ from: 0, to: RESPONSE, text: "send()", tone: "busy" }] }],
  },
  async: {
    title: "Asynchrónne fetch",
    handled: CLICK,
    lanes: [
      NET,
      {
        name: "Hlavné vlákno",
        segments: [
          { from: CLICK, to: CLICK + 90, text: "klik", tone: "run" },
          { from: RESPONSE, to: RESPONSE + 110, text: "then", tone: "run" },
        ],
      },
    ],
  },
}

const TONE = {
  wait: "border-dashed bg-muted",
  busy: "border-destructive bg-diff-removed",
  run: "border-foreground bg-diff-added",
}

const percent = (ms: number) => `${(ms / END) * 100}%`

function Track({ lane, now }: { lane: Lane; now: number }) {
  return (
    <div className="grid grid-cols-[5rem_1fr] items-center gap-2">
      <span>{lane.name}</span>
      <div className="relative h-7 rounded-sm border bg-background">
        {lane.segments
          .filter((s) => now >= 0 && s.from <= now)
          .map((s) => (
            <span
              key={s.from}
              className={cn("absolute inset-y-0.5 overflow-hidden rounded-sm border px-1 leading-5 whitespace-nowrap", TONE[s.tone])}
              style={{ left: percent(s.from), width: percent(Math.max(70, Math.min(s.to, now) - s.from)) }}
            >
              {s.text}
            </span>
          ))}
        {now >= 0 && <span aria-hidden className="absolute -inset-y-1 w-0.5 bg-foreground" style={{ left: percent(now) }} />}
      </div>
    </div>
  )
}

function clickText(handled: number, now: number) {
  if (now < CLICK) return "Klik zatiaľ nenastal."
  if (now < handled) return `Klik v čase ${CLICK} ms čaká, obsluha sa nespustila.`
  return `Klik v čase ${CLICK} ms sa obslúžil v čase ${handled} ms.`
}

function Side({ side, now, active }: { side: BlockingState["side"]; now: number; active: boolean }) {
  const { title, lanes, handled } = SIDES[side]
  return (
    <section aria-label={title} data-active={active} className={cn("flex min-w-0 flex-col gap-1.5 rounded-lg border p-2", active ? "border-2 border-foreground bg-card" : "border-dashed")}>
      <p className="font-semibold">
        {active && <span aria-hidden>▶ </span>}
        {title}
      </p>
      {lanes.map((lane) => (
        <Track key={lane.name} lane={lane} now={now} />
      ))}
      <p data-click className={cn("rounded-sm px-1", now >= CLICK && now < handled && "bg-diff-removed")}>
        {clickText(handled, now)}
      </p>
    </section>
  )
}

/** Tá istá požiadavka synchrónne a asynchrónne: čo robí hlavné vlákno a kedy sa obslúži klik. */
export function BlockingTimelines({ state }: BlockingTimelinesProps) {
  const { side, now } = state
  return (
    <section aria-label="Časové osi" className="flex min-w-0 flex-col gap-2 rounded-xl border bg-muted/30 p-2 text-xs">
      <p className="flex flex-wrap items-center gap-2">
        <Badge variant="outline">simulácia</Badge>
        <span className="text-muted-foreground">Zvislá čiara je čas {now} ms z {END} ms.</span>
      </p>
      <Side side="sync" now={side === "sync" ? now : END} active={side === "sync"} />
      {/* Kým krok opisuje synchrónny zápis, druhá os ešte nezačala. */}
      <Side side="async" now={side === "async" ? now : -1} active={side === "async"} />
    </section>
  )
}
