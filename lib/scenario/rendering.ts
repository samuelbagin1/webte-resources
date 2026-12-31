import { ScenarioError } from "./errors"

/** Zdroje dokumentu jedného kroku. */
export type RenderingFiles = { html: string; css?: string; js?: string }
/** Spoločné polia kroku vykresľovania. */
export type RenderingStep = { id: string; title: string; explain: string }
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

/** Overí malú sadu ukážok s vlastným zdrojom a označením riadkov pre každý krok. */
export function renderingScenario(scenario: Omit<RenderingScenario, "kind">): RenderingScenario {
  const expected = scenario.mode === "pipeline"
    ? ["dom", "cssom", "render", "layout", "paint"]
    : ["click", "role", "tabindex", "label", "expanded", "native"]
  if (scenario.steps.map((step) => step.id).join() !== expected.join()) {
    throw new ScenarioError("Neplatné poradie krokov vykresľovania.")
  }
  scenario.steps.forEach(({ id, files, focus, explain }) => {
    const lines = renderingSource(files).split("\n")
    if (!files.html.includes('id="ukazka"') || !explain.trim() ||
        !focus.length || focus.some((line) => !Number.isInteger(line) || line < 0 || line >= lines.length)) {
      throw new ScenarioError(`Neplatná ukážka v kroku ${id}.`)
    }
    if (files.js) new Function(files.js)
  })
  return { ...scenario, kind: "rendering" }
}
