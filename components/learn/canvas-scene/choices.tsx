import { Button } from "@/components/ui/button"
import type { CanvasParam, CanvasValues } from "@/lib/canvas/template"

import { ParamChoice } from "./param-choice"

/** Props prepínačov pod plátnom. */
export type ChoicesProps = {
  params: Record<string, CanvasParam>
  names: readonly string[]
  values: CanvasValues
  onChange: (next: CanvasValues) => void
  /** Ponúkne návrat na hodnoty z lekcie. */
  onReset?: () => void
}

/** Prepínače volieb v kóde (napr. `anticlockwise`) a obnovenie hodnôt. */
export function Choices({ params, names, values, onChange, onReset }: ChoicesProps) {
  const choices = names.flatMap((name) => {
    const param = params[name]
    return param.type === "choice" ? [{ name, param }] : []
  })
  if (!choices.length && !onReset) return null
  return (
    <div className="flex min-w-0 flex-wrap items-center justify-center gap-x-4 gap-y-1.5">
      {choices.map(({ name, param }) => (
        <ParamChoice
          key={name}
          label={param.label}
          value={String(values[name])}
          options={param.options}
          onChange={(value) => onChange({ [name]: value })}
        />
      ))}
      {onReset && (
        <Button type="button" size="xs" variant="ghost" onClick={onReset}>
          Obnoviť hodnoty
        </Button>
      )}
    </div>
  )
}
