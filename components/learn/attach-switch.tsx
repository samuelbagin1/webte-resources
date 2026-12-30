"use client"

import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import type { CssAttach } from "@/lib/scenario/css-columns"

const ATTACH: { value: CssAttach; label: string }[] = [
  { value: "internal", label: "Interný" },
  { value: "external", label: "Externý" },
]

/** Props prepínača pripojenia CSS. */
export type AttachSwitchProps = { attach: CssAttach; onAttach: (attach: CssAttach) => void }

/** Prepínač interného a externého CSS nad ľavým stĺpcom kódu. */
export function AttachSwitch({ attach, onAttach }: AttachSwitchProps) {
  return (
    <ToggleGroup
      aria-label="Pripojenie CSS"
      variant="outline"
      size="sm"
      spacing={1}
      value={[attach]}
      // Opätovné stlačenie by voľbu zrušilo; voľba ostáva.
      onValueChange={(next: string[]) => next[0] && onAttach(next[0] as CssAttach)}
    >
      {ATTACH.map(({ value, label }) => (
        <ToggleGroupItem
          key={value}
          value={value}
          className="text-xs aria-pressed:bg-primary aria-pressed:text-primary-foreground"
        >
          {label}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  )
}
