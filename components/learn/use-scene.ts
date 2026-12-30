"use client"

import type { CodeTabId } from "@/lib/code/tabs"
import type { CssScenario } from "@/lib/scenario/css"

import { useCodeTab } from "./code-panel/use-code-tab"
import type { OverlayContext } from "./overlay/use-overlay-data"
import { useSandbox } from "./sandbox/use-sandbox"
import { useCssScene } from "./use-css-scene"
import { useEdits } from "./use-edits"
import { useLineFlash } from "./use-line-flash"
import { useReducedMotion } from "./use-reduced-motion"
import { useSceneLinking } from "./use-scene-linking"
import { useViewport } from "./use-viewport"

/** Záložky kódu, ktoré CSS scéna vie ukázať. */
export type SceneTabId = Extract<CodeTabId, "css" | "tailwind" | "html">

/** Predvolené záložky: `css`, `tailwind` (ak ho scenár má) a `html`. */
export function defaultTabs(scenario: CssScenario): SceneTabId[] {
  return scenario.hasTailwind ? ["css", "tailwind", "html"] : ["css", "html"]
}

/**
 * Stav jednej CSS scény v kroku `index`: sandbox, aplikovanie kroku a úprav
 * a prepojenie kódu s náhľadom. `quiet` vypne
 * zacielenie (ihrisko), `rulesAt` povie, kde sú riadky CSS v kóde s dvoma stĺpcami. `SceneBody` iba rozloží to, čo tu vyjde.
 */
export function useScene(
  scenario: CssScenario,
  tabIds: readonly SceneTabId[],
  index: number,
  quiet = false,
  rulesAt?: { tab: CodeTabId; offset: number }
) {
  const meta = scenario.steps[index]
  const css = scenario.css[index]
  const [active] = useCodeTab(tabIds)
  const tailwind = active === "tailwind"
  const sandbox = useSandbox({ tailwind })
  const edit = useEdits(scenario, index, tailwind)
  const reducedMotion = useReducedMotion()
  const viewport = useViewport(scenario, meta)
  const { changes, edited, error, drawn } = useCssScene({
    scenario,
    client: sandbox.client,
    ready: sandbox.ready,
    generation: sandbox.generation,
    tailwind,
    step: index,
    reducedMotion,
    quiet,
    override: edit.override,
    userWidth: viewport.userWidth,
  })
  const { client, ready, generation } = sandbox
  const overlay: OverlayContext = {
    ...{ client, ready, generation, scenario },
    step: index,
    css: edit.override?.css ?? css,
    tailwind,
    refresh: drawn,
  }
  const { root, flash } = useLineFlash(rulesAt)
  const cssLines = (edit.cssCode?.code ?? scenario.code.css).lines
  const htmlLines = (tailwind ? edit.twCode : scenario.code.html).lines
  const linking = { client, ready, active, cssLines, htmlLines, flash }
  const { onLineHover, highlight, htmlPaths } = useSceneLinking(linking)
  const tabs = tabIds.map((id) => ({ id, code: scenario.code[id] }))
  return {
    index,
    meta,
    sandbox,
    tabs,
    root,
    onLineHover,
    highlight,
    htmlPaths,
    changes,
    edited: edited ?? null,
    edit,
    viewport,
    tailwind,
    overlay,
    error,
  }
}
