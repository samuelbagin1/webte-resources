"use client"

import type { CssScenario } from "@/lib/scenario/css"

import { SceneBody } from "./scene-body"
import { SceneFrame } from "./scene-frame"
import { defaultTabs, useScene, type SceneTabId } from "./use-scene"

/** Props ihriska (MDX: `<Playground title="…" scenario={x} />`). */
export type PlaygroundProps = {
  /** Nadpis a prístupný názov. */
  title: string
  /** Hotové ihrisko z `cssPlayground`. */
  scenario: CssScenario
  /** Záložky kódu, ako v `Scene`. */
  tabs?: readonly SceneTabId[]
}

/**
 * Ihrisko „Vyskúšaj“: kód, náhľad, ovládače, voliteľné prekrytie a panel
 * toho, čo úpravy zmenili. Bez krokov a bez zacielenia.
 */
export function Playground({ title, scenario, tabs }: PlaygroundProps) {
  const state = useScene(scenario, tabs ?? defaultTabs(scenario), 0, true)
  return (
    <section
      data-slot="playground"
      aria-label={title}
      className="my-6 flex flex-col gap-2"
    >
      <h3 className="text-sm font-semibold">{title}</h3>
      <SceneFrame>
        <SceneBody
          scenario={scenario}
          state={state}
          title={title}
          playground
        />
      </SceneFrame>
    </section>
  )
}
