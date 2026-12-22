import { ScenarioError } from "./errors"
import type { Predict } from "./types"

/** Zdroje dokumentu jedného kroku. */
export type RenderingFiles = { html: string; css?: string; js?: string }
/** Spoločné polia kroku vykresľovania. */
export type RenderingStep = { id: string; title: string; explain: string; predict?: Predict }
/** Stanica cesty od HTML k pixelom. */
export type PipelineStage = "dom" | "cssom" | "render" | "layout" | "paint"
/** Krok ukážky od klikateľného `div` po natívne tlačidlo. */
export type AriaStage = "click" | "role" | "tabindex" | "label" | "expanded" | "native"

/** Zmrazené dáta scény vykresľovania alebo ARIA. */
export type RenderingScenario = {
  kind: "rendering"
  mode: "pipeline" | "aria"
  steps: readonly (RenderingStep & { files: RenderingFiles; focus: number[] })[]
}

/** Zloží kopírovateľný HTML zdroj vrátane štýlov a obsluhy ukážky. */
export function renderingSource({ html, css, js }: RenderingFiles) {
  return [css && `<style>\n${css}\n</style>`, html, js && `<script>\n${js}\n</script>`]
    .filter(Boolean).join("\n")
}

function validPrediction(predict: Predict, index: number) {
  return index > 0 && predict.options.length >= 2 && Number.isInteger(predict.answer) &&
    predict.answer >= 0 && predict.answer < predict.options.length
}

/** Overí malú sadu ukážok s vlastným zdrojom a označením riadkov pre každý krok. */
export function renderingScenario(scenario: Omit<RenderingScenario, "kind">): RenderingScenario {
  const expected = scenario.mode === "pipeline"
    ? ["dom", "cssom", "render", "layout", "paint"]
    : ["click", "role", "tabindex", "label", "expanded", "native"]
  if (scenario.steps.map((step) => step.id).join() !== expected.join()) {
    throw new ScenarioError("Neplatné poradie krokov vykresľovania.")
  }
  scenario.steps.forEach(({ id, files, focus, explain, predict }, index) => {
    const lines = renderingSource(files).split("\n")
    if (!files.html.includes('id="ukazka"') || !explain.trim() ||
        !focus.length || focus.some((line) => !Number.isInteger(line) || line < 0 || line >= lines.length)) {
      throw new ScenarioError(`Neplatná ukážka v kroku ${id}.`)
    }
    if (predict && !validPrediction(predict, index)) {
      throw new ScenarioError(`Neplatná predpoveď v kroku ${id}.`)
    }
    if (files.js) new Function(files.js)
  })
  return { ...scenario, kind: "rendering" }
}

/** Prepínače skrytia v scéne troch stromov: kľúč a popis. */
export const TREE_SWITCHES = [
  ["display", "display: none"],
  ["visibility", "visibility: hidden"],
  ["opacity", "opacity: 0"],
  ["hidden", "hidden"],
  ["aria", 'aria-hidden="true"'],
] as const

/** Kľúč prepínača skrytia. */
export type TreeSwitch = (typeof TREE_SWITCHES)[number][0]
/** Zapnuté prepínače skrytia. */
export type TreeFlags = Partial<Record<TreeSwitch, boolean>>

/** Z jednej kombinácie vyrobí zdroj aj dokument náhľadu. */
export function treeFiles(flags: TreeFlags): RenderingFiles {
  const properties = TREE_SWITCHES.slice(0, 3)
    .filter(([id]) => flags[id])
    .map(([, declaration]) => `  ${declaration};`)
  return {
    html: [
      '<button id="ukazka" type="button"',
      flags.hidden && "  hidden",
      flags.aria && '  aria-hidden="true" disabled',
      '  onclick="',
      '    this.nextElementSibling.value++">',
      "  Oznam",
      "</button>",
      "<output",
      '  aria-label="Kliknutia">0</output>',
    ].filter(Boolean).join("\n"),
    css: properties.length ? ["#ukazka {", ...properties, "}"].join("\n") : undefined,
  }
}
