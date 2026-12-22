"use client"

import type { TraceData, TraceStep } from "@/lib/scenario/trace"

import { ChangeLog } from "../change-log"
import { CodePanel } from "../code-panel/code-panel"
import { Explain } from "../explain"
import { Predict } from "../predict"
import { SceneLayout } from "../scene-layout"
import { useStep } from "../step-player/use-step"
import { useReveal } from "../use-reveal"
import { TraceConsole } from "./trace-console"
import { TraceVisual } from "./trace-visual"

type Props = { scenario: TraceData; title: string }

const toRow = (summary: string) => ({
  selector: summary,
  prop: "",
  label: "",
  summary,
  before: "",
  after: "",
  count: 1,
})

type ResultProps = {
  scenario: TraceData
  step: TraceStep<unknown>
  /** Index kroku, ktorého stav je zobrazený. */
  shown: number
  reveal: ReturnType<typeof useReveal>
}

/** Stav a konzola po kroku `shown`; `-1` je stav pred prvým krokom. */
function viewAt({ steps, empty }: TraceData, shown: number) {
  const current: TraceStep<unknown> | undefined = steps[shown]
  return {
    state: current?.state ?? empty,
    previous: steps[shown - 1]?.state ?? empty,
    log: current?.log ?? [],
    added: current?.added.length ?? 0,
  }
}

/** Predpoveď, vizuál, panel zmien, vysvetlenie a pod nimi konzola. */
function Result({ scenario, step, shown, reveal }: ResultProps) {
  const view = viewAt(scenario, shown)
  return (
    <div className="flex min-w-0 flex-col gap-2">
      {step.predict && (
        <Predict key={step.id} predict={step.predict} resolved={reveal.resolved} onResolve={reveal.resolve} />
      )}
      <TraceVisual view={scenario.view} declarations={scenario.declarations} state={view.state} previous={view.previous} />
      {!reveal.gated && (
        <>
          <ChangeLog rows={step.rows.map(toRow)} />
          <Explain text={step.explain} />
        </>
      )}
      <TraceConsole log={view.log} added={view.added} />
    </div>
  )
}

/** Kód vľavo, výsledok kroku vpravo a oznámenie pre čítače obrazovky. */
export function TraceBody({ scenario, title }: Props) {
  const { index } = useStep()
  const step = scenario.steps[index]
  const reveal = useReveal(index, !!step.predict)
  // Kým je predpoveď zakrytá, vizuál a konzola ostávajú v stave pred krokom.
  const shown = reveal.gated ? index - 1 : index
  return (
    <>
      <SceneLayout
        code={<CodePanel label={`Kód: ${title}`} tabs={[{ id: "js", code: scenario.code, copy: scenario.source }]} />}
        result={<Result scenario={scenario} step={step} shown={shown} reveal={reveal} />}
      />
      <p aria-live="polite" className="sr-only">
        {reveal.gated ? "Najprv odpovedz na otázku." : `Krok ${index + 1}: ${step.title}. ${step.rows.join("; ")}`}
      </p>
    </>
  )
}
