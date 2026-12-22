/**
 * Porovnanie SVG a canvasu (ADR 0018): modelová scéna, ktorej stav nesie HTML
 * a kód po daný krok. Plochy sa z nich v prehliadači vytvoria naozaj; `verify`
 * spustí ten istý kód nad náhradným dokumentom.
 */

import { runCompare } from "./compare-fake"
import { modelScenario, type ModelData, type ModelScenario, type ModelStepInput } from "./model"

/** Čo má krok dosiahnuť; kontroluje `verify`. */
export interface CompareExpected {
  /** `cx` prvého kruhu. */
  x: number
  circles: number
  zoom: number
  listeners: boolean
}

/** Stav pre vizualizér. */
export interface CompareState extends CompareExpected {
  html: string
  /** Kód po tento krok. */
  code: string
}

/** Vstup buildera `compareScenario`. */
export interface CompareOptions {
  html: string
  code: string
  steps: (Omit<ModelStepInput<CompareState>, "state"> & { state: CompareExpected })[]
}

async function verify({ steps }: ModelData<CompareState>): Promise<string[]> {
  return steps.flatMap(({ id, state }) => {
    const { html, code, ...expected } = state
    const start = Number(/cx="(\d+)"/.exec(html)?.[1])
    const real: Record<string, unknown> = runCompare(code, start)
    return Object.entries(expected)
      .filter(([key, value]) => real[key] !== value)
      .map(([key, value]) => `krok „${id}“: ${key} je ${String(real[key])}, scéna tvrdí ${String(value)}`)
  })
}

/** Zostaví scenár: kód kroku je program po jeho posledný riadok. */
export function compareScenario({ html, code, steps }: CompareOptions): ModelScenario<CompareState> {
  const lines = code.split("\n")
  return modelScenario<CompareState>({
    view: "svg-canvas",
    code,
    html,
    empty: { html, code: "", x: 60, circles: 1, zoom: 1, listeners: false },
    steps: steps.map((step) => ({
      ...step,
      state: { ...step.state, html, code: lines.slice(0, Math.max(...step.lines)).join("\n") },
    })),
    verify,
  })
}
