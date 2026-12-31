"use client"

import { ariaRows, pipelineRows } from "@/lib/rendering/results"
import type { AriaStage, PipelineStage, RenderingScenario } from "@/lib/scenario/rendering"

import { ShortcutsHelp } from "../shortcuts-help"
import { StepPlayer } from "../step-player/step-player"
import { useStep } from "../step-player/use-step"
import { PipelineView } from "./pipeline-view"
import { ReaderPreview } from "./reader-preview"
import { RenderingLayout } from "./rendering-layout"

type Props = { id: string; title: string; scenario: RenderingScenario }

function SceneBody({ scenario, title }: Omit<Props, "id">) {
  const { index } = useStep()
  const step = scenario.steps[index]
  const pipeline = scenario.mode === "pipeline"

  return (
    <RenderingLayout
      title={title} files={step.files} focus={step.focus} explain={step.explain}
      watchClick={!pipeline}
      reserve={pipeline ? "min-h-64" : "min-h-52"}
      rows={(snapshot) => pipeline ? pipelineRows(step.id as PipelineStage, snapshot) : ariaRows(step.id as AriaStage, snapshot)}
      visual={(snapshot) => pipeline
        ? <PipelineView stage={step.id as PipelineStage} snapshot={snapshot} />
        : <ReaderPreview key={step.id} snapshot={snapshot} />}
    />
  )
}

/** Krokovanie pohľadov na vykresľovanie alebo zmien sémantiky tlačidla. */
export function RenderingScene({ id, scenario, title }: Props) {
  return (
    <div className="my-6" data-scene={scenario.mode}>
      <StepPlayer scene={id} steps={scenario.steps} linesAt={(i) => scenario.steps[i].focus.length} label={title} tools={<ShortcutsHelp codeToggle={false} />}>
        <SceneBody scenario={scenario} title={title} />
      </StepPlayer>
    </div>
  )
}
