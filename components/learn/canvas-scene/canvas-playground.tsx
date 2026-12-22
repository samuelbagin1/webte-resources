"use client"

import { useMemo } from "react"

import { activeParams, canvasFrame, type CanvasScenario } from "@/lib/scenario/canvas"

import { CanvasStage } from "../canvas-stage/canvas-stage"
import { CodePanel } from "../code-panel/code-panel"
import { Choices } from "./choices"
import { ParamSliders } from "./param-sliders"
import { useCanvasValues } from "./use-canvas-values"

/** Props voľného skúšania. */
export type CanvasPlaygroundProps = {
  title: string
  /** Scenár s jediným krokom a parametrami. */
  scenario: CanvasScenario
}

/** Kód s číslami, ktoré menia ovládače; plátno sa prekreslí hneď. */
export function CanvasPlayground({ title, scenario }: CanvasPlaygroundProps) {
  const { values, set, edited, reset } = useCanvasValues(scenario)
  const step = scenario.steps.length - 1
  const key = JSON.stringify(values)
  const frame = useMemo(() => canvasFrame(scenario, step, JSON.parse(key)), [scenario, step, key])
  const names = activeParams(scenario, step)
  // Vo voľnom skúšaní sa nič nezavádza po krokoch.
  const code = { lines: frame.code.lines, introducedAt: frame.code.lines.map(() => -1) }
  return (
    <section aria-label={title} data-slot="canvas-playground" className="@container my-6 grid min-w-0 gap-3 md:grid-cols-2">
      <div className="min-w-0">
        <CodePanel label={`Kód: ${title}`} tabs={[{ id: "js", code, copy: frame.source }]} />
      </div>
      <div className="@container flex min-w-0 flex-col gap-2">
        <CanvasStage code={frame.source} size={scenario.size} label={title} protractor="always" />
        <Choices params={scenario.params} names={names} values={values} onChange={set} onReset={edited ? reset : undefined} />
        <ParamSliders params={scenario.params} names={names} values={values} onChange={(name, value) => set({ [name]: value })} />
      </div>
    </section>
  )
}
