"use client"

import { useState } from "react"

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

/** Ktoré predpovede sú odhalené. */
function useReveal(index: number, predicted: boolean) {
  const [revealed, setRevealed] = useState<ReadonlySet<number>>(new Set())
  const resolved = revealed.has(index)
  return {
    resolved,
    gated: predicted && !resolved,
    resolve: () => setRevealed((s) => new Set(s).add(index)),
  }
}

/**
 * Stav jednej CSS scény v kroku `index`: sandbox, aplikovanie kroku a úprav,
 * odhaľovanie predpovedí a prepojenie kódu s náhľadom. `quiet` vypne
 * zacielenie (ihrisko). `SceneBody` iba rozloží to, čo tu vyjde.
 */
export function useScene(
  scenario: CssScenario,
  tabIds: readonly SceneTabId[],
  index: number,
  quiet = false
) {
  const meta = scenario.steps[index]
  const css = scenario.css[index]
  const [active] = useCodeTab(tabIds)
  const tailwind = active === "tailwind"
  const sandbox = useSandbox({ tailwind })
  const reveal = useReveal(index, !!meta.predict)
  const edit = useEdits(scenario, index, tailwind, reveal.gated)
  const reducedMotion = useReducedMotion()
  const viewport = useViewport(scenario, meta, index)
  const { changes, edited, error, drawn } = useCssScene({
    scenario,
    client: sandbox.client,
    ready: sandbox.ready,
    generation: sandbox.generation,
    tailwind,
    step: index,
    gated: reveal.gated,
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
    gated: reveal.gated,
    tailwind,
    refresh: drawn,
  }
  const { root, flash } = useLineFlash()
  const cssLines = (edit.cssCode?.code ?? scenario.code.css).lines
  const linking = { client, ready, active, cssLines, flash }
  const { onLineHover } = useSceneLinking(linking)
  const tabs = tabIds.map((id) => ({ id, code: scenario.code[id] }))
  return {
    ...reveal,
    index,
    meta,
    sandbox,
    tabs,
    root,
    onLineHover,
    changes,
    edited: edited ?? null,
    edit,
    viewport,
    tailwind,
    overlay,
    error,
  }
}
