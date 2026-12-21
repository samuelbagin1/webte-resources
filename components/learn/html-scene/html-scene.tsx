"use client"

import type { HtmlScenario } from "@/lib/scenario/html"

import { ChangeLog, rowText } from "../change-log"
import { CodePanel } from "../code-panel/code-panel"
import { Explain } from "../explain"
import { Predict } from "../predict"
import { SceneLayout } from "../scene-layout"
import { ShortcutsHelp } from "../shortcuts-help"
import { StepPlayer } from "../step-player/step-player"
import { useStep } from "../step-player/use-step"
import { useReveal } from "../use-reveal"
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
  const { gated, resolved, resolve } = useReveal(index, !!meta.predict)
  // Pred odhalením predpovede ostáva nákres v stave predchádzajúceho kroku.
  const shown = gated ? scenario.states[Math.max(0, index - 1)] : state
  const spoken = gated
    ? "Najprv odpovedz na otázku."
    : rows.map(rowText).join("; ") || "Bez viditeľnej zmeny."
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
              tree={shown.tree}
              highlight={gated ? [] : state.renamed}
            />
            <LandmarkList items={shown.landmarks} />
            {meta.predict && (
              <Predict
                key={meta.id}
                predict={meta.predict}
                resolved={resolved}
                onResolve={resolve}
              />
            )}
            {!gated && (
              <>
                <ChangeLog rows={rows} math={meta.math} />
                <Explain text={meta.explain} />
              </>
            )}
          </div>
        }
      />
      <p aria-live="polite" className="sr-only">
        Krok {index + 1}: {meta.title}. {spoken}
      </p>
    </>
  )
}

/**
 * Scéna, v ktorej kroky menia HTML: vľavo kód so zmenenými riadkami, vpravo
 * nákres blokov, orientačné body a panel zmien. Nepoužíva iframe.
 */
export function HtmlScene({ id, title, scenario }: HtmlSceneProps) {
  return (
    <div className="my-6" data-scene="html">
      <StepPlayer
        scene={id}
        steps={scenario.steps}
        label={title}
        tools={<ShortcutsHelp codeToggle={false} />}
      >
        <Body scenario={scenario} title={title} />
      </StepPlayer>
    </div>
  )
}
