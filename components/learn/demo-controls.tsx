"use client"

import type { ReactNode } from "react"

import { Checkbox } from "@/components/ui/checkbox"
import { Slider } from "@/components/ui/slider"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

type ChoiceProps<T extends string> = {
  /** Vlastnosť, ktorú tlačidlá nastavujú. */
  label: string
  options: readonly T[]
  /** Bez hodnoty nie je zvolené žiadne tlačidlo. */
  value: T | null
  onChange: (value: T) => void
}

/** Tlačidlá s hodnotami jednej vlastnosti; zvolená je najviac jedna. */
export function Choice<T extends string>({
  label,
  options,
  value,
  onChange,
}: ChoiceProps<T>) {
  return (
    <div className="flex flex-col gap-2">
      <span className="font-mono text-xs text-muted-foreground">{label}</span>
      <ToggleGroup
        aria-label={label}
        variant="outline"
        size="sm"
        spacing={1}
        className="flex-wrap"
        value={value === null ? [] : [value]}
        // Opätovné stlačenie by voľbu zrušilo; voľba ostáva.
        onValueChange={(next: string[]) => next[0] && onChange(next[0] as T)}
      >
        {options.map((option) => (
          <ToggleGroupItem
            key={option}
            value={option}
            className="font-mono text-xs aria-pressed:bg-primary aria-pressed:text-primary-foreground"
          >
            {option}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </div>
  )
}

type DemoSliderProps = {
  /** Popis nad posuvníkom. */
  label: ReactNode
  /** Prístupný názov, jedinečný v lekcii. */
  name: string
  min: number
  max: number
  step?: number
  /** Jednotka za hodnotou (predvolene `px`). */
  unit?: string
  value: number
  onChange: (value: number) => void
}

/** Posuvník s popisom a aktuálnou hodnotou. */
export function DemoSlider({
  label,
  name,
  min,
  max,
  step = 1,
  unit = "px",
  value,
  onChange,
}: DemoSliderProps) {
  return (
    <div className="flex flex-col gap-2 text-sm">
      <span className="flex justify-between gap-2">
        <span>{label}</span>
        <span className="font-mono tabular-nums">
          {value}
          {unit}
        </span>
      </span>
      <Slider
        value={[value]}
        min={min}
        max={max}
        step={step}
        aria-label={name}
        onValueChange={(next) => onChange(Array.isArray(next) ? next[0] : next)}
      />
    </div>
  )
}

type DemoCheckboxProps = {
  text: string
  /** Deklarácia za textom. */
  code: string
  checked: boolean
  onChange: (checked: boolean) => void
}

/** Políčko, ktoré prvku pridá jednu deklaráciu. */
export function DemoCheckbox({
  text,
  code,
  checked,
  onChange,
}: DemoCheckboxProps) {
  return (
    <label className="flex items-center gap-2 text-sm">
      <Checkbox
        aria-label={`${text} ${code}`}
        checked={checked}
        onCheckedChange={() => onChange(!checked)}
      />
      <span>
        {text} <code className="font-mono text-xs">{code}</code>
      </span>
    </label>
  )
}
