"use client"

import { ArrowDownIcon, ArrowUpIcon } from "lucide-react"
import { useState } from "react"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { linkWinner, LVFHA, type LinkState } from "@/lib/css/link-states"
import { cn } from "@/lib/utils"

/** Farby s kontrastom aspoň 4,5 : 1 na bielej. */
const COLOR: Record<LinkState, string> = {
  link: "#1d4ed8",
  visited: "#6b21a8",
  "focus-visible": "#92400e",
  hover: "#047857",
  active: "#b91c1c",
}

const TOGGLES = LVFHA.slice(1)

function States({
  on,
  onToggle,
}: {
  on: ReadonlySet<LinkState>
  onToggle: (state: LinkState) => void
}) {
  return (
    <fieldset className="flex flex-wrap gap-x-4 gap-y-2 text-sm">
      <legend className="mb-1 font-medium">Simuluj stav</legend>
      {TOGGLES.map((state) => (
        <label key={state} className="flex items-center gap-2">
          <Checkbox
            aria-label={`:${state}`}
            checked={on.has(state)}
            onCheckedChange={() => onToggle(state)}
          />
          <code className="font-mono">:{state}</code>
        </label>
      ))}
    </fieldset>
  )
}

function Rules({
  order,
  winner,
  onMove,
}: {
  order: readonly LinkState[]
  winner: LinkState
  onMove: (at: number, by: -1 | 1) => void
}) {
  return (
    <ol aria-label="Pravidlá v poradí kódu" className="flex flex-col gap-1">
      {order.map((state, i) => (
        <li
          key={state}
          className={cn(
            "flex items-center justify-between gap-2 rounded-lg border px-2 py-1",
            state === winner && "border-2 border-primary"
          )}
        >
          <code className="font-mono text-xs">
            a:{state} {`{ color: ${COLOR[state]}; }`}
          </code>
          <span className="flex gap-1">
            {([-1, 1] as const).map((by) => {
              const off = by < 0 ? i === 0 : i === order.length - 1
              const Icon = by < 0 ? ArrowUpIcon : ArrowDownIcon
              return (
                <Button
                  key={by}
                  type="button"
                  size="icon-sm"
                  variant="outline"
                  aria-disabled={off || undefined}
                  className="aria-disabled:opacity-40"
                  aria-label={`Posunúť a:${state} ${by < 0 ? "vyššie" : "nižšie"}`}
                  onClick={() => !off && onMove(i, by)}
                >
                  <Icon />
                </Button>
              )
            })}
          </span>
        </li>
      ))}
    </ol>
  )
}

/**
 * Simulácia stavov odkazu: zapnuté pseudotriedy a meniteľné poradie pravidiel
 * ukážu, ktorá farba vyhrá a prečo sa odporúča poradie L-V-F-H-A.
 */
export function LinkStates() {
  const [order, setOrder] = useState<readonly LinkState[]>(LVFHA)
  const [on, setOn] = useState<ReadonlySet<LinkState>>(new Set())
  const winner = linkWinner(order, on)

  const toggle = (state: LinkState) => {
    const next = new Set(on)
    if (!next.delete(state)) next.add(state)
    setOn(next)
  }
  const move = (at: number, by: -1 | 1) => {
    const next = [...order]
    ;[next[at], next[at + by]] = [next[at + by], next[at]]
    setOrder(next)
  }

  return (
    <section
      aria-label="Stavy odkazu"
      className="my-4 flex flex-col gap-3 rounded-xl border bg-card p-3"
    >
      <p className="text-sm text-muted-foreground">
        Simulácia: stav zapína políčko, nie myš.
      </p>
      <States on={on} onToggle={toggle} />
      <Rules order={order} winner={winner} onMove={move} />
      <p className="rounded-lg border bg-white p-3">
        <span className="underline" style={{ color: COLOR[winner] }}>
          Ukážkový odkaz
        </span>
      </p>
      <p aria-live="polite" data-testid="link-winner" className="text-sm">
        Vyhrá a:{winner}, lebo je to posledné pravidlo v kóde, ktoré odkaz
        práve vyberá.
      </p>
      <Button
        type="button"
        size="sm"
        variant="secondary"
        className="self-start"
        onClick={() => setOrder(LVFHA)}
      >
        Pôvodné poradie
      </Button>
    </section>
  )
}
