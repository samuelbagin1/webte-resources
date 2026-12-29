"use client"

import type { TraceData, TraceStep } from "@/lib/scenario/trace"

import { CodePanel } from "../code-panel/code-panel"
import { Explain } from "../explain"
import { SceneLayout } from "../scene-layout"
import { StepLog } from "../step-log"
import { summaryRow } from "../summary-row"
import { useStep } from "../step-player/use-step"
import { TraceConsole } from "./trace-console"
import { TraceDiagram, TraceVisual, hasDiagram, hasOwnConsole } from "./trace-visual"

type Props = { scenario: TraceData; title: string }

type ResultProps = {
  scenario: TraceData
  /** Index kroku, ktorého stav je zobrazený. */
  shown: number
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

/** Vizuál a pod ním konzola. */
function Result({ scenario, shown }: ResultProps) {
  const view = viewAt(scenario, shown)
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <TraceVisual view={scenario.view} declarations={scenario.declarations} {...view} />
      {!hasOwnConsole(scenario.view) && <TraceConsole log={view.log} added={view.added} />}
    </div>
  )
}

/** Kód, stav po kroku, zmeny s vysvetlením a oznámenie pre čítače obrazovky. */
export function TraceBody({ scenario, title }: Props) {
  const { index } = useStep()
  const step = scenario.steps[index]
  const { state, previous } = viewAt(scenario, index)
  return (
    <>
      <SceneLayout
        code={<CodePanel label={`Kód: ${title}`} tabs={[{ id: "js", code: scenario.code, copy: scenario.source }]} />}
        result={<Result scenario={scenario} shown={index} />}
        aside={
          <>
            <StepLog keepHistory={hasDiagram(scenario.view)} rows={step.rows.map(summaryRow)} entryAt={(i) => ({ rows: scenario.steps[i].rows.map(summaryRow) })} />
            <Explain text={step.explain} />
            <TraceDiagram view={scenario.view} state={state} previous={previous} />
          </>
        }
      />
      <p aria-live="polite" className="sr-only">
        {`Krok ${index + 1}: ${step.title}. ${step.rows.join("; ")}`}
      </p>
    </>
  )
}
