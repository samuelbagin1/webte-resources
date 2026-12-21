"use client"

import { useCallback, useMemo, useState } from "react"

import { editCode } from "@/lib/edit/code"
import {
  declaredValue,
  hasEdits,
  NO_EDITS,
  setFlag,
  setValue,
  toggle,
  type Edits,
} from "@/lib/edit/edits"
import { editedTailwindCode, previewOverride } from "@/lib/edit/override"
import type { CssScenario } from "@/lib/scenario/types"

/**
 * Úpravy používateľa nad stavom kroku. Platia pre jeden krok a jednu záložku:
 * po zmene kroku alebo záložky sa zahodia. Pri `gated` sa upravovať nedá,
 * lebo náhľad ukazuje predchádzajúci krok.
 */
export function useEdits(
  scenario: CssScenario,
  step: number,
  tailwind: boolean,
  gated: boolean
) {
  const scope = `${step}|${tailwind}`
  const [state, setState] = useState({ scope, edits: NO_EDITS })
  // Zahodenie počas renderu, aby staré úpravy neprebleskli v novom kroku.
  if (state.scope !== scope) setState({ scope, edits: NO_EDITS })
  const edits = state.scope === scope && !gated ? state.edits : NO_EDITS
  const update = useCallback(
    (change: (edits: Edits) => Edits) =>
      setState((s) => ({ scope: s.scope, edits: change(s.edits) })),
    []
  )
  const css = scenario.css[step]
  const interactive =
    scenario.toggles ||
    scenario.numbers.length > 0 ||
    scenario.switches.length > 0 ||
    scenario.counters.length > 0 ||
    scenario.controls.length > 0

  const override = useMemo(
    () => previewOverride(scenario, step, edits),
    [scenario, step, edits]
  )
  const cssCode = useMemo(
    () =>
      interactive && !gated
        ? editCode(scenario.code.css, css, step, tailwind ? NO_EDITS : edits)
        : null,
    [interactive, gated, scenario, css, step, edits, tailwind]
  )
  const twCode = useMemo(
    () =>
      tailwind && override
        ? editedTailwindCode(scenario, step, override.classes)
        : scenario.code.tailwind,
    [tailwind, override, scenario, step]
  )

  return {
    edits,
    active: hasEdits(edits),
    override,
    cssCode,
    twCode,
    setValue: (selector: string, prop: string, value: string) =>
      update((e) =>
        setValue(e, selector, prop, value, declaredValue(css, selector, prop))
      ),
    toggle: (selector: string, prop?: string) =>
      update((e) => toggle(e, selector, prop)),
    setFlag: (key: string, value: number, original: number) =>
      update((e) => setFlag(e, key, value, original)),
    reset: () => update(() => NO_EDITS),
  }
}

/** Výsledok `useEdits`. */
export type SceneEdits = ReturnType<typeof useEdits>
