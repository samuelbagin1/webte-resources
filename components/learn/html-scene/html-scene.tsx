"use client"

import type { HtmlScenario } from "@/lib/scenario/html"
import { linesInStep } from "@/lib/step/line-time"

import { rowText } from "../change-log"
import { CodePanel } from "../code-panel/code-panel"
import { Explain } from "../explain"
import { SceneLayout } from "../scene-layout"
import { ShortcutsHelp } from "../shortcuts-help"
import { StepLog } from "../step-log"
import { StepPlayer } from "../step-player/step-player"
import { useStep } from "../step-player/use-step"
import { LandmarkList } from "./landmark-list"
import { Wireframe } from "./wireframe"

/** Props HTML scény (MDX: `<HtmlScene id="a" title="…" scenario={x} />`). */
export type HtmlSceneProps = {
  /** Id scény, tvorí hash `#krok-<id>-<n>`. */
  id: string
  /** Prístupný názov scény. */
  title: string
  /** Hotový scenár z `htmlScenario`. */
  scenario: HtmlScenario
}

function Body({ scenario, title }: { scenario: HtmlScenario; title: string }) {
  const { index } = useStep()
  const meta = scenario.steps[index]
  const state = scenario.states[index]
  const rows = scenario.rows[index]
  const spoken = rows.map(rowText).join("; ") || "Bez viditeľnej zmeny."
  return (
    <>
      <SceneLayout
        code={
          <CodePanel
            tabs={[{ id: "html", code: scenario.code }]}
            label={`Kód: ${title}`}
          />
        }
        result={
          <div className="flex flex-col gap-2">
            <Wireframe
              label="Nákres stránky"
              tree={state.tree}
              highlight={state.renamed}
            />
            <LandmarkList items={state.landmarks} />
          </div>
        }
        aside={
          <>
            <StepLog rows={rows} math={meta.math} entryAt={(i) => ({ rows: scenario.rows[i], math: scenario.steps[i].math })} />
            <Explain text={meta.explain} />
          </>
        }
      />
      <p aria-live="polite" className="sr-only">
        Krok {index + 1}: {meta.title}. {spoken}
      </p>
    </>
  )
}

/**
 * Scéna, v ktorej kroky menia HTML: hore kód so zmenenými riadkami, dole
 * nákres blokov a orientačné body, vedľa panel zmien. Nepoužíva iframe.
 */
export function HtmlScene({ id, title, scenario }: HtmlSceneProps) {
  return (
    <div className="my-6" data-scene="html">
      <StepPlayer
        scene={id}
        steps={scenario.steps}
        linesAt={(i) => linesInStep(scenario.code, i)}
        label={title}
        tools={<ShortcutsHelp codeToggle={false} />}
      >
        <Body scenario={scenario} title={title} />
      </StepPlayer>
    </div>
  )
}
