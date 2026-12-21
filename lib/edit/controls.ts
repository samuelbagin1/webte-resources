/** Ovládače vlastností: hodnota z úprav, jej zápis a Tailwind trieda. */

import type { Control, ControlOption } from "@/lib/scenario/types"

import { declaredValue, editKey, type Edits } from "./edits"
import { numberTokens } from "./numbers"

/** Možnosť v jednotnom tvare. */
export function optionOf(option: ControlOption) {
  return typeof option === "string"
    ? { value: option, label: option, tw: undefined }
    : { label: option.value, tw: undefined, ...option }
}

/** Platná hodnota vlastnosti ovládača (úprava má prednosť), alebo `undefined`. */
export function controlValue(
  control: Control,
  css: string,
  edits: Edits
): string | undefined {
  return (
    edits.values[editKey(control.selector, control.prop)] ??
    declaredValue(css, control.selector, control.prop)
  )
}

const unitOf = (control: Control) =>
  control.type === "slider" ? (control.unit ?? "px") : ""

/** Poloha posuvníka pre hodnotu; bez čísla `initial` alebo `min`. */
export function sliderPosition(control: Control, value?: string): number {
  if (control.type !== "slider") return 0
  const [token] = numberTokens(value ?? "")
  const at = token?.value ?? control.initial ?? control.min
  return Math.min(control.max, Math.max(control.min, at))
}

/** Zápis hodnoty z polohy posuvníka. */
export const sliderValue = (control: Control, position: number) =>
  `${position}${unitOf(control)}`

/** Má ovládač Tailwind zápis? Bez neho v záložke Tailwind nefunguje. */
export function hasTailwindForm(control: Control): boolean {
  return control.type === "slider"
    ? !!control.tw
    : control.options.some((o) => !!optionOf(o).tw)
}

function classFor(control: Control, value: string): string | undefined {
  if (control.type === "slider") {
    return control.tw?.replace("{value}", value.replace(/\s+/g, "_"))
  }
  return control.options.map(optionOf).find((o) => o.value === value)?.tw
}

/** Triedy z upravených ovládačov podľa selektora. */
export function editClasses(
  controls: readonly Control[],
  edits: Edits
): Record<string, string> {
  const out: Record<string, string> = {}
  for (const control of controls) {
    const value = edits.values[editKey(control.selector, control.prop)]
    const cls = value === undefined ? undefined : classFor(control, value)
    if (cls) {
      const { selector } = control
      out[selector] = out[selector] ? `${out[selector]} ${cls}` : cls
    }
  }
  return out
}
