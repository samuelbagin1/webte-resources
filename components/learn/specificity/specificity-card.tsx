import { ArrowDownIcon, ArrowUpIcon, TrophyIcon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import type { RankedRule } from "@/lib/css/cascade"
import { cn } from "@/lib/utils"

import { InlineText } from "../inline-text"

/** Props karty jednej deklarácie. */
export type SpecificityCardProps = {
  property: string
  rule: RankedRule
  /** Počet deklarácií (na krajné tlačidlá poradia). */
  count: number
  /** Posun v kóde o jedno miesto; bez neho sa tlačidlá neukážu. */
  onMove?: (by: -1 | 1) => void
}

const COLUMNS = ["ID", "trieda", "prvok"] as const

function Score({ rule }: { rule: RankedRule }) {
  return (
    <dl
      aria-label="Špecificita"
      className="flex gap-1 text-center font-mono tabular-nums"
    >
      {COLUMNS.map((name, i) => (
        <div key={name} className="min-w-9 rounded border px-1">
          <dt className="text-[10px] text-muted-foreground">{name}</dt>
          <dd className="text-sm font-semibold">{rule.specificity[i]}</dd>
        </div>
      ))}
    </dl>
  )
}

function Move({
  rule,
  count,
  onMove,
}: Pick<SpecificityCardProps, "rule" | "count"> & {
  onMove: (by: -1 | 1) => void
}) {
  return (
    <span className="flex gap-1">
      {([-1, 1] as const).map((by) => {
        const off = by < 0 ? rule.order === 1 : rule.order === count
        const Icon = by < 0 ? ArrowUpIcon : ArrowDownIcon
        return (
          <Button
            key={by}
            type="button"
            size="icon-sm"
            variant="outline"
            aria-disabled={off || undefined}
            className="aria-disabled:opacity-40"
            aria-label={`Posunúť ${rule.selector} v kóde ${by < 0 ? "vyššie" : "nižšie"}`}
            onClick={() => !off && onMove(by)}
          >
            <Icon />
          </Button>
        )
      })}
    </span>
  )
}

function Title({ rule }: { rule: RankedRule }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <code className="font-mono text-sm font-semibold">
        {rule.inline ? 'style="…"' : rule.selector}
      </code>
      {rule.winner && (
        <Badge>
          <TrophyIcon data-icon="inline-start" />
          Víťaz
        </Badge>
      )}
      {rule.inline && <Badge variant="outline">inline</Badge>}
      {rule.important && (
        <Badge variant="outline" className="border-foreground font-mono">
          !important
        </Badge>
      )}
    </div>
  )
}

/** Karta: selektor, deklarácia (porazená prečiarknutá), dôvod a skóre. Inline štýl nemá selektor, teda ani skóre a poradie. */
export function SpecificityCard(props: SpecificityCardProps) {
  const { property, rule, onMove } = props
  return (
    <li
      data-winner={rule.winner || undefined}
      className={cn(
        "flex items-center gap-3 rounded-lg border px-2 py-1.5",
        rule.winner ? "border-2 border-primary" : "border-border"
      )}
    >
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex items-center justify-between gap-2">
          <Title rule={rule} />
          <span className="flex shrink-0 items-center gap-2 text-xs text-muted-foreground">
            {rule.inline ? "v HTML" : `${rule.order}. v kóde`}
            {onMove && <Move rule={rule} count={props.count} onMove={onMove} />}
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
          <code className={cn("font-mono", rule.winner ? "text-foreground" : "line-through")}>
            {property}: {rule.value}
            {rule.important && " !important"};
          </code>
          {!rule.winner && <span className="sr-only">Prebitá deklarácia.</span>}
          <span>
            <InlineText text={rule.reason} />
          </span>
        </div>
      </div>
      {!rule.inline && <Score rule={rule} />}
    </li>
  )
}
