"use client"

import { useMemo } from "react"

import { activeHandles, activeParams, canvasFrame, stepParams, type CanvasFrame, type CanvasScenario } from "@/lib/scenario/canvas"

import { CanvasStage } from "../canvas-stage/canvas-stage"
import { CodePanel } from "../code-panel/code-panel"
import { Explain } from "../explain"
import { SceneLayout } from "../scene-layout"
import { StepLog } from "../step-log"
import { useStep } from "../step-player/use-step"
import { summaryRow } from "../summary-row"
import { Choices } from "./choices"
import { stageHandles } from "./handles"
import { ParamSliders } from "./param-sliders"
import { useCanvasValues } from "./use-canvas-values"

type Props = { scenario: CanvasScenario; title: string }

type ResultProps = Props & {
  index: number
  frame: CanvasFrame
  store: ReturnType<typeof useCanvasValues>
}

/** Plátno, prepínače a posuvníky. */
function Result({ scenario, title, index, frame, store }: ResultProps) {
  const names = activeParams(scenario, index)
  // Pod plátnom sú iba voľby z riadkov kroku; skoršie sú až za nimi s tlačidlom obnovenia.
  const here = stepParams(scenario, index)
  const earlier = names.filter((name) => !here.includes(name))
  const { values, set, edited, reset } = store
  return (
    <div className="@container flex min-w-0 flex-col gap-2">
      <CanvasStage
        code={frame.source}
        size={scenario.size}
        label={title}
        handles={stageHandles(activeHandles(scenario, index), values, set)}
      />
      <Choices params={scenario.params} names={here} values={values} onChange={set} />
      <Choices params={scenario.params} names={earlier} values={values} onChange={set} onReset={edited ? reset : undefined} />
      <ParamSliders params={scenario.params} names={names} values={values} onChange={(name, value) => set({ [name]: value })} />
    </div>
  )
}

/** Kód, plátno, zmeny s vysvetlením a oznámenie pre čítače obrazovky. */
export function CanvasBody({ scenario, title }: Props) {
  const { index } = useStep()
  const step = scenario.steps[index]
  const store = useCanvasValues(scenario)
  const key = JSON.stringify(store.values)
  const frames = useMemo(
    () => scenario.steps.slice(0, index + 1).map((_, i) => canvasFrame(scenario, i, JSON.parse(key))),
    [scenario, index, key]
  )
  const frame = frames[index]
  return (
    <>
      <SceneLayout
        code={<CodePanel label={`Kód: ${title}`} tabs={[{ id: "js", code: frame.code, copy: frame.source }]} />}
        result={<Result {...{ scenario, title, index, frame, store }} />}
        aside={
          <>
            <StepLog rows={frame.rows.map(summaryRow)} entryAt={(i) => ({ rows: frames[i].rows.map(summaryRow) })} />
            <Explain text={step.explain} />
            {store.edited && <p data-explanation className="text-xs text-muted-foreground">Vysvetlenie platí pre pôvodné hodnoty kroku.</p>}
          </>
        }
      />
      <p aria-live="polite" className="sr-only">
        {`Krok ${index + 1}: ${step.title}. ${frame.rows.join("; ")}`}
      </p>
    </>
  )
}
