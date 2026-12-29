"use client"

import type { CssScenario } from "@/lib/scenario/css"
import { linesInStep } from "@/lib/step/line-time"

import { SceneBody } from "./scene-body"
import { ShortcutsHelp } from "./shortcuts-help"
import { StepPlayer } from "./step-player/step-player"
import { useStep } from "./step-player/use-step"
import { useCodeToggleKey } from "./use-code-toggle-key"
import { defaultTabs, useScene, type SceneTabId } from "./use-scene"

/** Props scény (MDX: `<Scene id="a" title="…" scenario={x} tabs={["css","tailwind"]} />`). */
export type SceneProps = {
  /** Id scény, tvorí hash `#krok-<id>-<n>`. */
  id: string
  /** Prístupný názov scény. */
  title: string
  /** Hotový scenár z `cssScenario` (čisté dáta zo súboru `.steps.ts`). */
  scenario: CssScenario
  /** Záložky kódu. Predvolene `css`, `tailwind` (ak ho scenár má) a `html`. */
  tabs?: readonly SceneTabId[]
}

function Steps({
  scenario,
  tabIds,
  title,
}: {
  scenario: CssScenario
  tabIds: readonly SceneTabId[]
  title: string
}) {
  const { index } = useStep()
  const state = useScene(scenario, tabIds, index)
  const scene = useCodeToggleKey(tabIds)
  return (
    <div ref={scene} className="contents">
      <SceneBody scenario={scenario} state={state} title={title} />
    </div>
  )
}

/**
 * Scéna „kód ↔ výsledok“ pre CSS scenár: vľavo `CodePanel`, vpravo náhľad
 * v izolovanom iframe s panelom zmien a vysvetlením, dole ovládanie krokov.
 * Sama nič nepočíta: kroky aplikuje `useCssScene`, prepojenie hovera a
 * kliknutia `useSceneLinking`.
 */
export function Scene({ id, title, scenario, tabs }: SceneProps) {
  const tabIds = tabs ?? defaultTabs(scenario)
  return (
    <div className="my-6">
      <StepPlayer
        scene={id}
        steps={scenario.steps}
        linesAt={(i) => linesInStep(scenario.code.css, i) || linesInStep(scenario.code.html, i)}
        label={title}
        tools={<ShortcutsHelp codeToggle={tabIds.includes("tailwind")} />}
      >
        <Steps scenario={scenario} tabIds={tabIds} title={title} />
      </StepPlayer>
    </div>
  )
}
