"use client"

import { useState } from "react"

import type { CodeTabId } from "@/lib/code/tabs"
import { targetAt, type CssScenario } from "@/lib/scenario/css"

import type { CodePanelTab } from "./code-panel/code-panel"
import { useCodeTab } from "./code-panel/use-code-tab"
import { useSandbox } from "./sandbox/use-sandbox"
import { useStep } from "./step-player/use-step"
import { useCssScene } from "./use-css-scene"
import { useNthOverlay } from "./use-nth-overlay"
import { useLineFlash } from "./use-line-flash"
import { useReducedMotion } from "./use-reduced-motion"
import { useSceneLinking } from "./use-scene-linking"

/** Záložky kódu, ktoré CSS scéna vie ukázať. */
export type SceneTabId = Extract<CodeTabId, "css" | "tailwind" | "html">

/**
 * Stav jednej CSS scény (volá sa vo vnútri `StepPlayer`): sandbox, aplikovanie
 * aktuálneho kroku, odhaľovanie predpovedí a prepojenie kódu s náhľadom.
 * `Scene` iba rozloží to, čo tu vyjde.
 */
export function useScene(scenario: CssScenario, tabIds: readonly SceneTabId[]) {
  const { index } = useStep()
  const meta = scenario.steps[index]
  const [active] = useCodeTab(tabIds)
  const tailwind = active === "tailwind"
  const sandbox = useSandbox({ tailwind })
  const [revealed, setRevealed] = useState<ReadonlySet<number>>(new Set())
  const resolved = revealed.has(index)
  const gated = !!meta.predict && !resolved
  const reducedMotion = useReducedMotion()
  const { changes, error, drawn } = useCssScene({
    scenario,
    client: sandbox.client,
    ready: sandbox.ready,
    generation: sandbox.generation,
    tailwind,
    step: index,
    gated,
    reducedMotion,
  })
  const nth = useNthOverlay({
    client: sandbox.client,
    ready: sandbox.ready,
    generation: sandbox.generation,
    selector: targetAt(scenario, index),
    enabled: scenario.overlay === "nth" && !gated,
    refresh: drawn,
  })
  const { root, flash } = useLineFlash()
  const { onLineHover } = useSceneLinking({
    client: sandbox.client,
    ready: sandbox.ready,
    active,
    cssLines: scenario.code.css.lines,
    flash,
  })
  const tabs: CodePanelTab[] = tabIds.map((id) => ({
    id,
    code: scenario.code[id],
  }))
  return {
    index,
    meta,
    sandbox,
    tabs,
    root,
    onLineHover,
    changes,
    nth,
    error,
    gated,
    resolved,
    resolve: () => setRevealed((s) => new Set(s).add(index)),
  }
}
