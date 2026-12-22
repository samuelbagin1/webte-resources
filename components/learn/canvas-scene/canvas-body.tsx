"use client"

import { useMemo } from "react"

import { activeHandles, activeParams, canvasFrame, stepParams, type CanvasFrame, type CanvasScenario } from "@/lib/scenario/canvas"

import { CanvasStage } from "../canvas-stage/canvas-stage"
import { ChangeLog } from "../change-log"
import { CodePanel } from "../code-panel/code-panel"
import { Explain } from "../explain"
import { Predict } from "../predict"
import { SceneLayout } from "../scene-layout"
import { useStep } from "../step-player/use-step"
import { summaryRow } from "../summary-row"
import { useReveal } from "../use-reveal"
import { Choices } from "./choices"
import { stageHandles } from "./handles"
import { ParamSliders } from "./param-sliders"
import { useCanvasValues } from "./use-canvas-values"

type Props = { scenario: CanvasScenario; title: string }

type ResultProps = Props & {
  index: number
  /** Krok, ktorého stav plátno ukazuje (pri zakrytej predpovedi predošlý). */
  frame: CanvasFrame
  shown: number
  reveal: ReturnType<typeof useReveal>
  store: ReturnType<typeof useCanvasValues>
}

/** Plátno, prepínače, predpoveď, zmeny, vysvetlenie a pod nimi posuvníky. */
function Result({ scenario, title, index, frame, shown, reveal, store }: ResultProps) {
  const step = scenario.steps[index]
  const names = activeParams(scenario, shown)
  // Pod plátnom sú iba voľby z riadkov kroku; skoršie sú pod vysvetlením, aby sa krok zmestil na obrazovku.
  const here = stepParams(scenario, shown)
  const earlier = names.filter((name) => !here.includes(name))
  const { values, set, edited, reset } = store
  return (
    <div className="@container flex min-w-0 flex-col gap-2">
      <CanvasStage
        code={frame.source}
        size={scenario.size}
        label={title}
        handles={stageHandles(activeHandles(scenario, shown), values, set)}
      />
      <Choices params={scenario.params} names={here} values={values} onChange={set} />
      {step.predict && (
        <Predict key={step.id} predict={step.predict} resolved={reveal.resolved} onResolve={reveal.resolve} />
      )}
      {!reveal.gated && (
        <>
          <ChangeLog rows={frame.rows.map(summaryRow)} />
          <Explain text={step.explain} />
          {edited && <p className="text-xs text-muted-foreground">Vysvetlenie platí pre pôvodné hodnoty kroku.</p>}
        </>
      )}
      <Choices params={scenario.params} names={earlier} values={values} onChange={set} onReset={edited ? reset : undefined} />
      <ParamSliders params={scenario.params} names={names} values={values} onChange={(name, value) => set({ [name]: value })} />
    </div>
  )
}

/** Kód vľavo, plátno a zmeny vpravo a oznámenie pre čítače obrazovky. */
export function CanvasBody({ scenario, title }: Props) {
  const { index } = useStep()
  const step = scenario.steps[index]
  const reveal = useReveal(index, !!step.predict)
  const store = useCanvasValues(scenario)
  const shown = reveal.gated ? index - 1 : index
  const key = JSON.stringify(store.values)
  // Kód panela je vždy po aktuálny krok; plátno pri predpovedi o krok pozadu.
  const current = useMemo(() => canvasFrame(scenario, index, JSON.parse(key)), [scenario, index, key])
  const frame = useMemo(
    () => (shown === index ? current : canvasFrame(scenario, shown, JSON.parse(key))),
    [scenario, shown, index, current, key]
  )
  return (
    <>
      <SceneLayout
        code={<CodePanel label={`Kód: ${title}`} tabs={[{ id: "js", code: current.code, copy: current.source }]} />}
        result={<Result {...{ scenario, title, index, frame, shown, reveal, store }} />}
      />
      <p aria-live="polite" className="sr-only">
        {reveal.gated ? "Najprv odpovedz na otázku." : `Krok ${index + 1}: ${step.title}. ${current.rows.join("; ")}`}
      </p>
    </>
  )
}
