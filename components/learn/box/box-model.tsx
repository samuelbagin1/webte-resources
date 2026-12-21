import { Button } from "@/components/ui/button"
import { BOX_LAYERS, type BoxLayer, type BoxMetrics } from "@/lib/css/box-model"
import { cn } from "@/lib/utils"

import { BoxDiagram } from "./box-diagram"
import { BoxGaps, BoxTotals, SizingCompare } from "./box-facts"

/** Props panelu box modelu (iba dáta a spätné volania). */
export type BoxModelProps = {
  selector: string
  boxes: readonly BoxMetrics[]
  selected: number
  onSelect: (index: number) => void
  visible: readonly BoxLayer[]
  onToggle: (layer: BoxLayer) => void
}

const SWATCH: Record<BoxLayer, string> = {
  margin: "bg-(--box-margin)",
  border: "bg-(--box-border)",
  padding: "bg-(--box-padding)",
  content: "bg-(--box-content)",
}

function Toggles({
  visible,
  onToggle,
}: Pick<BoxModelProps, "visible" | "onToggle">) {
  return (
    <div
      role="group"
      aria-label="Vrstvy v náhľade"
      className="flex flex-wrap gap-1"
    >
      {BOX_LAYERS.map((layer) => {
        const on = visible.includes(layer)
        return (
          <Button
            key={layer}
            type="button"
            size="sm"
            variant={on ? "secondary" : "outline"}
            aria-pressed={on}
            onClick={() => onToggle(layer)}
          >
            <span
              aria-hidden
              className={cn(
                "size-3 rounded-sm border border-foreground/40",
                on && SWATCH[layer]
              )}
            />
            {layer === "content" ? "obsah" : layer}
          </Button>
        )
      })}
    </div>
  )
}

function Picker({
  count,
  selected,
  onSelect,
}: { count: number } & Pick<BoxModelProps, "selected" | "onSelect">) {
  return (
    <div
      role="group"
      aria-label="Meraný prvok"
      className="flex flex-wrap gap-1"
    >
      {Array.from({ length: count }, (_, i) => (
        <Button
          key={i}
          type="button"
          size="sm"
          variant={i === selected ? "default" : "outline"}
          aria-pressed={i === selected}
          onClick={() => onSelect(i)}
        >
          {i + 1}. prvok
        </Button>
      ))}
    </div>
  )
}

/**
 * Textová podoba `BoxOverlay`: diagram box modelu, prepínače vrstiev,
 * výpočet celkového rozmeru, porovnanie `box-sizing` a medzery medzi prvkami.
 */
export function BoxModel(props: BoxModelProps) {
  const { selector, boxes, selected } = props
  const box = boxes[selected]
  return (
    <section
      aria-label="Box model"
      className="@container flex flex-col gap-3 rounded-xl border bg-card p-3 text-card-foreground"
    >
      <h3 className="text-xs font-medium text-muted-foreground">
        Box model <code className="font-mono text-foreground">{selector}</code>
      </h3>
      {!box ? (
        <p className="text-sm text-muted-foreground">
          Selektor nevybral žiadny prvok.
        </p>
      ) : (
        <>
          {boxes.length > 1 && (
            <Picker
              count={boxes.length}
              selected={selected}
              onSelect={props.onSelect}
            />
          )}
          <Toggles visible={props.visible} onToggle={props.onToggle} />
          {/* V širšom stĺpci vedľa seba, aby bol panel nižší. */}
          <div className="grid items-start gap-3 @lg:grid-cols-2">
            <BoxDiagram box={box} label={selector} />
            <div className="flex flex-col gap-3">
              <BoxTotals box={box} />
              <BoxGaps boxes={boxes} />
              <SizingCompare box={box} />
            </div>
          </div>
        </>
      )}
    </section>
  )
}
