"use client"

import { useMemo, useState } from "react"

import type { CssScenario } from "@/lib/scenario/css"
import { cssColumns, RULES_AT, type CssAttach } from "@/lib/scenario/css-columns"

import { CssColumnsView } from "./css-columns"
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
  /** Namiesto záložiek CSS a pod ním HTML (bez Tailwindu). */
  stacked?: boolean
  /** Dva stĺpce ako v `Scene`: HTML s CSS a HTML s Tailwindom; ovládače menia oba. */
  columns?: boolean
}

const CSS_ONLY: readonly SceneTabId[] = ["css"]

type BodyProps = Pick<PlaygroundProps, "title" | "scenario" | "tabs" | "stacked">

function TabbedLab({ title, scenario, tabs, stacked }: BodyProps) {
  const tabIds = stacked ? CSS_ONLY : (tabs ?? defaultTabs(scenario))
  const state = useScene(scenario, tabIds, 0, true)
  return <SceneBody scenario={scenario} state={state} title={title} playground stacked={stacked} />
}

/** Náhľad beží s CSS; triedy v pravom stĺpci sa menia spolu s ním. */
function ColumnsLab({ title, scenario }: BodyProps) {
  const [attach, setAttach] = useState<CssAttach>("internal")
  const state = useScene(scenario, CSS_ONLY, 0, true, RULES_AT[attach])
  const { cssCode, twCode } = state.edit
  const css = cssCode?.code ?? scenario.code.css
  const columns = useMemo(() => cssColumns(scenario, { css, tailwind: twCode }), [scenario, css, twCode])
  const view = { title, columns, attach, onAttach: setAttach, root: state.root, onHover: state.highlight }
  return (
    <SceneBody scenario={scenario} state={state} title={title} playground code={<CssColumnsView {...view} />} />
  )
}

/**
 * Ihrisko „Vyskúšaj“: kód, náhľad, ovládače, voliteľné prekrytie a panel
 * toho, čo úpravy zmenili. Bez krokov a bez zacielenia.
 */
export function Playground({ title, columns, ...body }: PlaygroundProps) {
  const Lab = columns ? ColumnsLab : TabbedLab
  return (
    <section data-slot="playground" aria-label={title} className="my-6 flex flex-col gap-2">
      <h3 className="text-sm font-semibold">{title}</h3>
      <SceneFrame>
        <Lab title={title} {...body} />
      </SceneFrame>
    </section>
  )
}
