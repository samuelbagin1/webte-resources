/** `@media`, `width` kroku a špecificita: chyby, ktoré by inak ticho skreslili náhľad. */

import type { ParsedRule } from "./css-parse"
import { ScenarioError } from "./errors"
import type { CssScenarioOptions } from "./types"

/** `parsed[n]` sú pravidlá kroku n. */
export function validateViewport(
  options: CssScenarioOptions,
  parsed: readonly ParsedRule[][]
): void {
  const media = parsed.flat().some((r) => r.at)
  if (media && options.overlay === "specificity") {
    throw new ScenarioError("overlay „specificity“ nepodporuje @media.")
  }
  if (options.viewport) return
  if (media) {
    throw new ScenarioError(
      "scenár s @media potrebuje viewport (nastaviteľnú šírku náhľadu)."
    )
  }
  const step = options.steps.find((s) => s.width !== undefined)
  if (step) {
    throw new ScenarioError(`krok „${step.id}“: width vyžaduje viewport.`)
  }
}
