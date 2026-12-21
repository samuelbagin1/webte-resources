import { Button } from "@/components/ui/button"
import { Slider } from "@/components/ui/slider"
import { matchesCondition } from "@/lib/css/media"
import type { ViewportOptions } from "@/lib/scenario/types"

/** Zvolená šírka náhľadu; `screen` je šírka, na ktorú sa náhľad zmenší. */
export type WidthChoice = { width: number; screen?: number }

/** Props ovládania šírky náhľadu. */
export type ViewportControlsProps = {
  viewport: ViewportOptions
  /** Šírka viewportu náhľadu v px. */
  width: number
  /** Šírku zadal krok alebo používateľ; inak sa berie šírka panela. */
  fixed: boolean
  /** Používateľ zmenil šírku, dá sa obnoviť. */
  changed: boolean
  onChange: (choice: WidthChoice | null) => void
  /** Podmienky `@media` zobrazeného CSS. */
  queries: readonly string[]
}

function Breakpoints({
  queries,
  width,
}: Pick<ViewportControlsProps, "queries" | "width">) {
  return (
    <ul className="flex flex-col gap-0.5 text-xs" aria-label="Podmienky @media">
      {queries.map((query) => {
        const applies = matchesCondition(query, width)
        if (applies === null) return null
        return (
          <li key={query} className="flex flex-wrap gap-x-2">
            <code className="font-mono">{query}</code>
            <span className={applies ? "font-semibold" : "text-muted-foreground"}>
              {applies ? "✓ platí" : "✗ neplatí"}
            </span>
          </li>
        )
      })}
    </ul>
  )
}

/**
 * Posuvník a tlačidlá šírky náhľadu s aktuálnou hodnotou a stavom podmienok
 * `@media`. Mení skutočný viewport iframe.
 */
export function ViewportControls(props: ViewportControlsProps) {
  const { viewport, width, fixed, changed, onChange, queries } = props
  const { min = 280, max = 1200, presets = [] } = viewport
  return (
    <div
      role="group"
      aria-label="Šírka náhľadu"
      className="flex flex-col gap-2 rounded-xl border bg-card p-3 text-card-foreground"
    >
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="text-muted-foreground">Šírka náhľadu</span>
        <output className="font-mono tabular-nums">
          {width} px{fixed ? "" : " (podľa panela)"}
        </output>
      </div>
      <Slider
        aria-label="Šírka náhľadu"
        min={min}
        max={max}
        step={10}
        value={[Math.min(max, Math.max(min, width))]}
        onValueChange={(next: number | readonly number[]) =>
          onChange({ width: [next].flat()[0] })
        }
      />
      {(presets.length > 0 || changed) && (
        <div className="flex flex-wrap gap-2">
          {presets.map(({ label, ...choice }) => (
            <Button
              key={label}
              type="button"
              variant="outline"
              size="xs"
              onClick={() => onChange(choice)}
            >
              {label}
            </Button>
          ))}
          {changed && (
            <Button
              type="button"
              variant="ghost"
              size="xs"
              onClick={() => onChange(null)}
            >
              Obnoviť šírku
            </Button>
          )}
        </div>
      )}
      <Breakpoints queries={queries} width={width} />
    </div>
  )
}
