import { Meter } from "@ui-sdk/react/meter"

/** Props merača zadržaných objektov. */
export type RetainedMeterProps = {
  value: number
  max: number
  /** Čo sa počíta, napríklad `polia pole`. */
  unit: string
}

/** Počet zadržaných objektov z inštrumentácie ukážky, nie z pamäte prehliadača. */
export function RetainedMeter({ value, max, unit }: RetainedMeterProps) {
  return (
    <div className="flex min-w-0 flex-col gap-1 rounded-lg border bg-card p-2">
      <p className="text-sm font-medium tabular-nums">
        Zadržané objekty: {value} <span className="font-normal text-muted-foreground">({unit})</span>
      </p>
      <Meter value={value} min={0} max={max} aria-label="Zadržané objekty" className="h-2 overflow-hidden rounded-full border border-input">
        <div className="h-full bg-primary" style={{ width: `${(value / max) * 100}%` }} />
      </Meter>
      <p className="text-xs text-muted-foreground">
        Počet z inštrumentácie okolo zobrazeného kódu, nie meranie pamäte.
      </p>
    </div>
  )
}
