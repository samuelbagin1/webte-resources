"use client"

import type { ModelData, ModelStep } from "@/lib/scenario/model"

import { CodePair } from "../code-panel/code-pair"
import { CodePanel, type CodePanelTab } from "../code-panel/code-panel"
import { Explain } from "../explain"
import { SceneLayout } from "../scene-layout"
import { StepLog } from "../step-log"
import { useStep } from "../step-player/use-step"
import { summaryRow } from "../summary-row"
import { TraceConsole } from "../trace/trace-console"
import { MODEL_VIEWS } from "./views"

type Props = { scenario: ModelData; title: string }

type ResultProps = {
  scenario: ModelData
  /** Index kroku, ktorého stav je zobrazený; `-1` je stav pred prvým krokom. */
  shown: number
}

/** Stavy po kroku `shown` a pred ním. */
function viewAt({ steps, empty }: ModelData, shown: number) {
  return {
    current: steps[shown] as ModelStep<unknown> | undefined,
    state: steps[shown]?.state ?? empty,
    previous: steps[shown - 1]?.state ?? empty,
  }
}

/** Vizuál a pod ním konzola. */
function Result({ scenario, shown }: ResultProps) {
  const { current, state, previous } = viewAt(scenario, shown)
  const { Main } = MODEL_VIEWS[scenario.view]
  const hasConsole = scenario.steps.some((s) => s.added.length > 0)
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <Main state={state} previous={previous} />
      {hasConsole && <TraceConsole log={current?.log ?? []} added={current?.added.length ?? 0} />}
    </div>
  )
}

/** Program a, ak ho scéna má, HTML, nad ktorým beží (dlhý program sa posúva za krokom). */
function codeTabs({ code, source, html }: ModelData): CodePanelTab[] {
  const program: CodePanelTab = { id: "js", code, copy: source }
  if (!html) return [program]
  const lines = html.split("\n")
  const markup = { lines, introducedAt: lines.map(() => -1) }
  return [{ ...program, followFocus: true }, { id: "html", code: markup, copy: html }]
}

/** Jeden panel kódu, alebo dva kódy vedľa seba. */
function Code({ scenario, title }: Props) {
  if (scenario.panes) return <CodePair title={title} panes={scenario.panes} />
  return <CodePanel label={`Kód: ${title}`} tabs={codeTabs(scenario)} />
}

/** Kód, stav po kroku, zmeny s vysvetlením a oznámenie pre čítače obrazovky. */
export function ModelBody({ scenario, title }: Props) {
  const { index } = useStep()
  const step = scenario.steps[index]
  return (
    <>
      <SceneLayout
        code={<Code scenario={scenario} title={title} />}
        result={<Result scenario={scenario} shown={index} />}
        aside={
          <>
            <StepLog rows={step.rows.map(summaryRow)} entryAt={(i) => ({ rows: scenario.steps[i].rows.map(summaryRow) })} />
            <Explain text={step.explain} />
          </>
        }
      />
      <p aria-live="polite" className="sr-only">
        {`Krok ${index + 1}: ${step.title}. ${step.rows.join("; ")}`}
      </p>
    </>
  )
}
