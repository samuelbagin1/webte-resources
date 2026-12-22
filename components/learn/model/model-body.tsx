"use client"

import type { ModelData, ModelStep } from "@/lib/scenario/model"

import { ChangeLog } from "../change-log"
import { CodePanel, type CodePanelTab } from "../code-panel/code-panel"
import { Explain } from "../explain"
import { Predict } from "../predict"
import { SceneLayout } from "../scene-layout"
import { useStep } from "../step-player/use-step"
import { summaryRow } from "../summary-row"
import { TraceConsole } from "../trace/trace-console"
import { useReveal } from "../use-reveal"
import { MODEL_VIEWS } from "./views"

type Props = { scenario: ModelData; title: string }

type ResultProps = {
  scenario: ModelData
  step: ModelStep<unknown>
  /** Index kroku, ktorého stav je zobrazený; `-1` je stav pred prvým krokom. */
  shown: number
  reveal: ReturnType<typeof useReveal>
}

/** Stavy po kroku `shown` a pred ním. */
function viewAt({ steps, empty }: ModelData, shown: number) {
  return {
    current: steps[shown] as ModelStep<unknown> | undefined,
    state: steps[shown]?.state ?? empty,
    previous: steps[shown - 1]?.state ?? empty,
  }
}

/** Predpoveď, vizuál, panel zmien, vysvetlenie a pod nimi doplnky. */
function Result({ scenario, step, shown, reveal }: ResultProps) {
  const { current, state, previous } = viewAt(scenario, shown)
  const { Main, Extra } = MODEL_VIEWS[scenario.view]
  const hasConsole = scenario.steps.some((s) => s.added.length > 0)
  return (
    <div className="flex min-w-0 flex-col gap-2">
      {step.predict && (
        <Predict key={step.id} predict={step.predict} resolved={reveal.resolved} onResolve={reveal.resolve} />
      )}
      <Main state={state} previous={previous} />
      {!reveal.gated && (
        <>
          <ChangeLog rows={step.rows.map(summaryRow)} />
          <Explain text={step.explain} />
        </>
      )}
      {hasConsole && <TraceConsole log={current?.log ?? []} added={current?.added.length ?? 0} />}
      {Extra && <Extra state={state} previous={previous} />}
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

/** Kód vľavo, výsledok kroku vpravo a oznámenie pre čítače obrazovky. */
export function ModelBody({ scenario, title }: Props) {
  const { index } = useStep()
  const step = scenario.steps[index]
  const reveal = useReveal(index, !!step.predict)
  const shown = reveal.gated ? index - 1 : index
  return (
    <>
      <SceneLayout
        code={<CodePanel label={`Kód: ${title}`} tabs={codeTabs(scenario)} />}
        result={<Result scenario={scenario} step={step} shown={shown} reveal={reveal} />}
      />
      <p aria-live="polite" className="sr-only">
        {reveal.gated ? "Najprv odpovedz na otázku." : `Krok ${index + 1}: ${step.title}. ${step.rows.join("; ")}`}
      </p>
    </>
  )
}
