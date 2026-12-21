/** Z úprav vyrobí to, čo sa pošle do náhľadu, a kód, ktorý sa pritom ukáže. */

import type { CodeVersions } from "@/lib/code/line-marks"
import {
  contentAttrs,
  contentClasses,
  contentCss,
  type PathAttrs,
} from "@/lib/scenario/content"
import { tailwindCodeVersions } from "@/lib/scenario/tailwind-html"
import { splitClasses } from "@/lib/scenario/tailwind-merge"
import type { CssScenario, Watch } from "@/lib/scenario/types"

import { editClasses } from "./controls"
import { editedCss, hasEdits, type Edits } from "./edits"
import { editWatches } from "./watch"

/** Stav náhľadu s úpravami: CSS, pridané Tailwind triedy a čo sledovať. */
export interface PreviewOverride {
  css: string
  classes: Record<string, string>
  watch: Watch[]
  /** Atribúty prepínačov a počítadiel obsahu. */
  attrs?: PathAttrs
}

/** `null`, ak nie sú žiadne úpravy. */
export function previewOverride(
  scenario: CssScenario,
  step: number,
  edits: Edits
): PreviewOverride | null {
  if (!hasEdits(edits)) return null
  const css = scenario.css[step]
  const flags = edits.flags ?? {}
  const classes = editClasses(scenario.controls, edits)
  for (const [selector, value] of Object.entries(
    contentClasses(scenario, flags)
  ))
    classes[selector] = [classes[selector], value].filter(Boolean).join(" ")
  return {
    css: [editedCss(css, edits), contentCss(scenario, flags)]
      .filter(Boolean)
      .join("\n\n"),
    classes,
    watch: editWatches(css, edits, scenario.watches[step]),
    attrs: contentAttrs(scenario, flags),
  }
}

/** Kód záložky Tailwind po úpravách; ukazuje stav kroku, nie neskoršie kroky. */
export function editedTailwindCode(
  scenario: CssScenario,
  step: number,
  classes: Record<string, string>
): CodeVersions {
  const own = Object.entries(classes).map(([selector, value]) => ({
    step,
    selector,
    classes: splitClasses(value),
  }))
  if (own.length === 0) return scenario.code.tailwind
  const history = scenario.tw.filter((e) => e.step <= step)
  return tailwindCodeVersions(scenario.html, [...history, ...own])
}
