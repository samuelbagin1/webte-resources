"use client"

import { useId } from "react"

import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { plainText } from "@/lib/text/inline-md"
import { cn } from "@/lib/utils"

import { InlineText } from "./inline-text"

/** Props zoznamu možností s jednou správnou odpoveďou. */
export type ChoiceListProps = {
  /** Otázka (prístupný názov skupiny). */
  label: string
  options: readonly string[]
  /** Zvolená možnosť (0-based) alebo `null`. */
  value: number | null
  onChange: (index: number) => void
  /** Po overení: správna odpoveď dostane značku, nesprávna zvolená tiež. */
  answer?: number
  /** Overené: zamkne výber a ukáže správnosť. */
  checked?: boolean
}

/** Rádiové možnosti pre `Predict` a `Quiz`. Správnosť nikdy nenesie iba farba (text „správne“). */
export function ChoiceList({
  label,
  options,
  value,
  onChange,
  answer,
  checked,
}: ChoiceListProps) {
  const id = useId()
  return (
    <RadioGroup
      aria-label={plainText(label)}
      value={value === null ? "" : String(value)}
      onValueChange={(v) => !checked && onChange(Number(v))}
      className="gap-2"
    >
      {options.map((option, i) => {
        const correct = checked && i === answer
        const wrong = checked && i === value && i !== answer
        return (
          <label
            key={i}
            htmlFor={`${id}-${i}`}
            className={cn(
              "flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-sm",
              correct && "border-foreground bg-diff-added",
              wrong && "bg-diff-removed"
            )}
          >
            <RadioGroupItem
              id={`${id}-${i}`}
              value={String(i)}
              disabled={checked}
            />
            <span>
              <InlineText text={option} />
            </span>
            {correct && <span className="ml-auto text-xs">správne</span>}
            {wrong && <span className="ml-auto text-xs">nesprávne</span>}
          </label>
        )
      })}
    </RadioGroup>
  )
}
