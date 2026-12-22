"use client"

import { useState } from "react"

import { ariaRows, pipelineRows, treeRows } from "@/lib/rendering/results"
import {
  TREE_SWITCHES, treeFiles, type AriaStage, type PipelineStage,
  type RenderingScenario, type TreeFlags, type TreeSwitch,
} from "@/lib/scenario/rendering"

import { Predict } from "../predict"
import { ShortcutsHelp } from "../shortcuts-help"
import { StepPlayer } from "../step-player/step-player"
import { useStep } from "../step-player/use-step"
import { useReveal } from "../use-reveal"
import { PipelineView } from "./pipeline-view"
import { ReaderPreview } from "./reader-preview"
import { SceneFrame } from "../scene-frame"
import { RenderingLayout } from "./rendering-layout"
import { ThreeTreesView } from "./three-trees-view"

type Props = { id: string; title: string; scenario: RenderingScenario }

function SceneBody({ scenario, title }: Omit<Props, "id">) {
  const { index } = useStep()
  const step = scenario.steps[index]
  const reveal = useReveal(index, !!step.predict)
  const shown = scenario.steps[reveal.gated ? index - 1 : index]
  const pipeline = scenario.mode === "pipeline"
  const question = step.predict && (
    <Predict key={step.id} predict={step.predict} resolved={reveal.resolved} onResolve={reveal.resolve} />
  )

  return (
    <RenderingLayout
      title={title} files={shown.files} focus={shown.focus} explain={shown.explain}
      watchClick={!pipeline} question={question} gated={reveal.gated}
      reserve={pipeline ? "min-h-64" : "min-h-52"}
      rows={(snapshot) => pipeline ? pipelineRows(shown.id as PipelineStage, snapshot) : ariaRows(shown.id as AriaStage, snapshot)}
      visual={(snapshot) => pipeline
        ? <PipelineView stage={shown.id as PipelineStage} pending={reveal.gated ? step.id as PipelineStage : undefined} snapshot={snapshot} />
        : <ReaderPreview key={shown.id} snapshot={snapshot} />}
    />
  )
}

/** Krokovanie pohľadov na vykresľovanie alebo zmien sémantiky tlačidla. */
export function RenderingScene({ id, scenario, title }: Props) {
  return (
    <div className="my-6" data-scene={scenario.mode}>
      <StepPlayer scene={id} steps={scenario.steps} label={title} tools={<ShortcutsHelp codeToggle={false} />}>
        <SceneBody scenario={scenario} title={title} />
      </StepPlayer>
    </div>
  )
}

const treeExplanation: Record<TreeSwitch, string> = {
  display: "`display: none` vyradí box prvku z layoutu aj prvok zo stromu prístupnosti. Uzol zostáva v DOM.",
  visibility: "`visibility: hidden` skryje prvok a ponechá jeho box v layoute. Skrytý prvok neprijíma kliknutia ani fokus.",
  opacity: "`opacity: 0` zmení priehľadnosť bez zmeny členstva v stromoch. Samotná priehľadnosť nebráni kliknutiam ani fokusu.",
  hidden: "Bežný atribút `hidden` v ukážke vypne zobrazovanie prvku aj jeho box. Uzol zostáva v DOM.",
  aria: "`aria-hidden` vyradí prvok zo stromu prístupnosti. Ukážka pri tom pridá aj `disabled`, aby tlačidlo nebolo fokusovateľné.",
}

/** Kombinovateľné prepínače s rovnakým zdrojom pre kód aj náhľad. */
export function ThreeTreesScene() {
  const [state, setState] = useState(() => ({ files: treeFiles({}), flags: {} as TreeFlags, changed: undefined as TreeSwitch | undefined }))
  return (
    <div className="my-6 flex min-w-0 flex-col gap-2" data-scene="three-trees">
      <fieldset className="flex min-w-0 flex-wrap gap-2">
        <legend className="mb-1 text-sm font-medium">Skrývanie tlačidla</legend>
        {TREE_SWITCHES.map(([id, label]) => (
          <label key={id} className="flex min-h-11 cursor-pointer items-center gap-2 rounded-md border px-2 text-xs">
            <input type="checkbox" checked={!!state.flags[id]} onChange={(event) => {
              const checked = event.target.checked
              setState((old) => {
                const flags = { ...old.flags, [id]: checked }
                return { files: treeFiles(flags), flags, changed: id }
              })
            }} />
            <code>{label}</code>
          </label>
        ))}
      </fieldset>
      <SceneFrame>
        <RenderingLayout title="Tri stromy"
          files={state.files} focus={[]} rows={treeRows}
          explain={state.changed ? treeExplanation[state.changed] : "Tlačidlo má box v layoute, je viditeľné a má rolu v strome prístupnosti."}
          visual={(snapshot) => <ThreeTreesView snapshot={snapshot} />}
          reserve="min-h-52"
        />
      </SceneFrame>
    </div>
  )
}
