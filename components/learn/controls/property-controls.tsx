"use client"

import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Slider } from "@/components/ui/slider"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import {
  hasTailwindForm,
  optionOf,
  sliderPosition,
  sliderValue,
} from "@/lib/edit/controls"
import type { Control } from "@/lib/scenario/types"
import { cn } from "@/lib/utils"

/** Props ovládačov vlastností (iba dáta a spätné volania). */
export type PropertyControlsProps = {
  controls: readonly Control[]
  /** Platná hodnota každého ovládača (rovnaké poradie); `undefined` = nenastavená. */
  values: readonly (string | undefined)[]
  onChange: (control: Control, value: string) => void
  /** Záložka Tailwind: fungujú iba ovládače s Tailwind zápisom. */
  tailwind?: boolean
  /** Tlačidlo „Obnoviť hodnoty“, ak sú úpravy. */
  onReset?: () => void
}

type FieldProps = {
  control: Control
  value: string | undefined
  label: string
  disabled: boolean
  onChange: (value: string) => void
}

const UNSET = "predvolené"

function SliderField({
  control,
  value,
  label,
  disabled,
  onChange,
}: FieldProps) {
  if (control.type !== "slider") return null
  return (
    <Slider
      aria-label={label}
      min={control.min}
      max={control.max}
      step={control.step ?? 1}
      disabled={disabled}
      value={[sliderPosition(control, value)]}
      onValueChange={(next: number | readonly number[]) =>
        onChange(sliderValue(control, [next].flat()[0]))
      }
    />
  )
}

function ToggleField({ control, value, label, disabled, onChange }: FieldProps) {
  if (control.type !== "toggle") return null
  return (
    <ToggleGroup
      aria-label={label}
      variant="outline"
      size="sm"
      spacing={1}
      disabled={disabled}
      className="flex-wrap"
      value={value === undefined ? [] : [value]}
      // Opätovné stlačenie by hodnotu zrušilo; voľba ostáva.
      onValueChange={(next: string[]) => next[0] && onChange(next[0])}
    >
      {control.options.map(optionOf).map((o) => (
        <ToggleGroupItem
          key={o.value}
          value={o.value}
          className="font-mono text-xs aria-pressed:bg-primary aria-pressed:text-primary-foreground"
        >
          {o.label}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  )
}

function SelectField({ control, value, label, disabled, onChange }: FieldProps) {
  if (control.type !== "select") return null
  const items = control.options.map(optionOf)
  return (
    <Select
      items={items}
      value={value ?? null}
      disabled={disabled}
      onValueChange={(next: string | null) => next !== null && onChange(next)}
    >
      <SelectTrigger
        size="sm"
        aria-label={label}
        className="w-full border-input bg-background"
      >
        <SelectValue placeholder={UNSET} />
      </SelectTrigger>
      <SelectContent>
        {items.map((o) => (
          <SelectItem key={o.value} value={o.value}>
            {o.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

const FIELDS = {
  slider: SliderField,
  toggle: ToggleField,
  select: SelectField,
}

function Field(props: FieldProps) {
  const { control, value, label } = props
  const Input = FIELDS[control.type]
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <div className="flex items-baseline justify-between gap-2 text-xs">
        <span className="truncate text-muted-foreground">{label}</span>
        <output className="shrink-0 font-mono tabular-nums">
          {value ?? UNSET}
        </output>
      </div>
      <Input {...props} />
    </div>
  )
}

/**
 * `PropertyControls`: posuvníky, prepínače a zoznamy naviazané na vlastnosti
 * CSS. Hodnoty a úpravy drží scéna (`useEdits`).
 */
export function PropertyControls(props: PropertyControlsProps) {
  const { controls, values, onChange, tailwind, onReset } = props
  if (controls.length === 0) return null
  const off = !!tailwind && !controls.every(hasTailwindForm)
  return (
    <section
      aria-label="Ovládače vlastností"
      className="flex flex-col gap-2 py-1"
    >
      <div className={cn("grid gap-x-4 gap-y-2 @md:grid-cols-2", controls.length > 6 && "@xl:grid-cols-3 @3xl:grid-cols-4")}>
        {controls.map((control, i) => (
          <Field
            key={`${control.selector} ${control.prop}`}
            control={control}
            value={values[i]}
            label={control.label ?? `${control.selector} ${control.prop}`}
            disabled={!!tailwind && !hasTailwindForm(control)}
            onChange={(value) => onChange(control, value)}
          />
        ))}
      </div>
      {off && (
        <p className="text-xs text-muted-foreground">
          Neaktívne ovládače menia iba záložku CSS.
        </p>
      )}
      {onReset && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="self-start"
          onClick={onReset}
        >
          Obnoviť hodnoty
        </Button>
      )}
    </section>
  )
}
