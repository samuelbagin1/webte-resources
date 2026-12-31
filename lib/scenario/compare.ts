/**
 * Porovnanie SVG a canvasu (ADR 0018, 0042): modelová scéna s dvoma kódmi vedľa
 * seba. Každá strana je HTML so značkou a `<script>`; plochy sa z nich v
 * prehliadači vytvoria naozaj a `verify` spustí ten istý kód nad náhradnými prvkami.
 */

import { runCompare } from "./compare-fake"
import { ScenarioError } from "./errors"
import { modelScenario, programCode, type ModelData, type ModelScenario, type ModelStepInput } from "./model"

/** Čo má krok dosiahnuť; kontroluje `verify`. */
export interface CompareExpected {
  /** `cx` prvého kruhu. */
  x: number
  circles: number
  zoom: number
}

/** Značka jednej strany a kód, ktorý nad ňou po tento krok bežal. */
export interface CompareSide {
  html: string
  code: string
}

/** Stav pre vizualizér. */
export interface CompareState extends CompareExpected {
  svg: CompareSide
  canvas: CompareSide
}

/** Vysvetlenie kroku po častiach v poradí zobrazenia. */
export interface CompareExplain {
  svg: string
  canvas: string
  why: string
  use: string
}

/** Krok: riadky v každom z kódov, od 1. */
export interface CompareStepInput extends Pick<ModelStepInput<CompareState>, "id" | "title" | "rows"> {
  svg: number[]
  canvas: number[]
  state: CompareExpected
  explain: CompareExplain
}

/** Vstup buildera `compareScenario`. */
export interface CompareOptions {
  svg: string
  canvas: string
  steps: CompareStepInput[]
}

const EXPLAIN_LABELS: [keyof CompareExplain, string][] = [
  ["svg", "SVG"],
  ["canvas", "Canvas"],
  ["why", "Prečo je to tak"],
  ["use", "Kedy čo použiť"],
]

const explainText = (explain: CompareExplain) =>
  EXPLAIN_LABELS.map(([key, label]) => `**${label}:** ${explain[key]}`).join("\n\n")

/** Rozdelí stranu na značku a kód po riadok `last` vrátane. */
function sideAt(source: string, last: number): CompareSide {
  const lines = source.split("\n")
  const script = lines.indexOf("<script>")
  if (script < 0 || lines.at(-1) !== "</script>") {
    throw new ScenarioError("strana porovnania musí mať značku a za ňou <script>.")
  }
  return {
    html: lines.slice(0, script).join("\n").trim(),
    code: lines.slice(script + 1, Math.max(script + 1, last)).join("\n"),
  }
}

async function verify({ steps }: ModelData<CompareState>): Promise<string[]> {
  return steps.flatMap(({ id, state }) => {
    const { svg, canvas, ...expected } = state
    const start = Number(/cx="(\d+)"/.exec(svg.html)?.[1])
    const real: Record<string, unknown> = runCompare(svg.code, canvas.code, start)
    return Object.entries(expected)
      .filter(([key, value]) => real[key] !== value)
      .map(([key, value]) => `krok „${id}“: ${key} je ${String(real[key])}, scéna tvrdí ${String(value)}`)
  })
}

/** Zostaví scenár: kód strany v kroku je program po jej posledný riadok kroku. */
export function compareScenario({ svg, canvas, steps }: CompareOptions): ModelScenario<CompareState> {
  const pane = (label: string, source: string, side: "svg" | "canvas") => ({
    label,
    source,
    code: programCode(source.split("\n"), steps.map((step) => ({ lines: step[side] }))),
  })
  // V spojenom kóde sú riadky canvasu až za SVG a prázdnym riadkom.
  const offset = svg.split("\n").length + 1
  const scenario = modelScenario<CompareState>({
    view: "svg-canvas",
    code: `${svg}\n\n${canvas}`,
    empty: { svg: sideAt(svg, 0), canvas: sideAt(canvas, 0), x: 100, circles: 1, zoom: 1 },
    steps: steps.map((step) => ({
      id: step.id,
      title: step.title,
      rows: step.rows,
      explain: explainText(step.explain),
      lines: [...step.svg, ...step.canvas.map((line) => line + offset)],
      state: {
        ...step.state,
        svg: sideAt(svg, Math.max(...step.svg)),
        canvas: sideAt(canvas, Math.max(...step.canvas)),
      },
    })),
    verify,
  })
  return { ...scenario, panes: [pane("SVG", svg, "svg"), pane("Canvas", canvas, "canvas")] }
}
