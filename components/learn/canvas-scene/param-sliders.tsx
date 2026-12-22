import { Slider } from "@/components/ui/slider"
import { formatNumber } from "@/lib/canvas/format"
import type { CanvasParam, CanvasValues } from "@/lib/canvas/template"

/** Props posuvníkov čísel v kóde. */
export type ParamSlidersProps = {
  params: Record<string, CanvasParam>
  names: readonly string[]
  values: CanvasValues
  onChange: (name: string, value: number) => void
}

/** Posuvník pre každé číslo; hodnota sa hneď zapíše do kódu a plátno sa prekreslí. */
export function ParamSliders({ params, names, values, onChange }: ParamSlidersProps) {
  const numbers = names.flatMap((name) => {
    const param = params[name]
    return param.type === "number" ? [{ name, param }] : []
  })
  if (!numbers.length) return null
  return (
    <div className="grid grid-cols-1 gap-x-4 gap-y-2 rounded-xl border bg-card p-3 @sm:grid-cols-2">
      {numbers.map(({ name, param }) => (
        <label key={name} className="flex min-w-0 flex-col gap-1 text-xs">
          <span className="flex justify-between gap-2 font-mono">
            <span>{param.label}</span>
            <span className="tabular-nums">{formatNumber(Number(values[name]))}</span>
          </span>
          <Slider
            value={[Number(values[name])]}
            min={param.min}
            max={param.max}
            step={param.step ?? 1}
            aria-label={param.label}
            onValueChange={(next) => onChange(name, Array.isArray(next) ? next[0] : next)}
          />
        </label>
      ))}
    </div>
  )
}
