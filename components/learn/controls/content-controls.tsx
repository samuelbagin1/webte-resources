"use client"

import { MinusIcon, PlusIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import type { ContentCounter, ContentSwitch } from "@/lib/scenario/types"

/** Props prepínačov a počítadiel obsahu. */
export type ContentControlsProps = {
  switches: readonly ContentSwitch[]
  counters: readonly ContentCounter[]
  /** Upravený stav (`s0`, `c0`); chýbajúci kľúč je východisková hodnota. */
  flags: Readonly<Record<string, number>>
  onChange: (key: string, value: number, original: number) => void
  /** Záložka Tailwind: prepínač s CSS bez tried v nej nefunguje. */
  tailwind?: boolean
}

function Counter({
  counter,
  value,
  onChange,
}: {
  counter: ContentCounter
  value: number
  onChange: (value: number) => void
}) {
  const step = (delta: number, label: string, disabled: boolean) => (
    <Button
      type="button"
      variant="outline"
      size="icon-xs"
      aria-label={`${label}: ${counter.label}`}
      // Zablokované tlačidlo by stratilo fokus klávesnice.
      aria-disabled={disabled}
      className="aria-disabled:opacity-50"
      onClick={() => !disabled && onChange(value + delta)}
    >
      {delta > 0 ? <PlusIcon /> : <MinusIcon />}
    </Button>
  )
  return (
    <div role="group" aria-label={counter.label} className="flex items-center gap-2">
      <span className="text-xs text-muted-foreground">{counter.label}</span>
      {step(-1, "Ubrať", value <= counter.min)}
      <output className="min-w-4 text-center font-mono text-sm tabular-nums">
        {value}
      </output>
      {step(1, "Pridať", value >= counter.paths.length)}
    </div>
  )
}

/** Zaškrtávacie prepínače obsahu a tlačidlá počtu položiek. */
export function ContentControls(props: ContentControlsProps) {
  const { switches, counters, flags, onChange, tailwind } = props
  if (switches.length + counters.length === 0) return null
  return (
    <section
      aria-label="Obsah náhľadu"
      className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl border bg-card p-3 text-card-foreground"
    >
      {counters.map((counter, i) => (
        <Counter
          key={counter.label}
          counter={counter}
          value={flags[`c${i}`] ?? counter.initial}
          onChange={(value) => onChange(`c${i}`, value, counter.initial)}
        />
      ))}
      {switches.map((option, i) => (
        <label key={option.label} className="flex items-center gap-2 text-sm">
          <Checkbox
            aria-label={option.label}
            checked={!!flags[`s${i}`]}
            disabled={!!tailwind && !!option.css && !option.tw}
            onCheckedChange={(next) =>
              onChange(`s${i}`, next === true ? 1 : 0, 0)
            }
          />
          {option.label}
        </label>
      ))}
    </section>
  )
}
