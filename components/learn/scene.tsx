"use client"

import { useMemo, useState } from "react"

import type { CssScenario } from "@/lib/scenario/css"
import { cssColumns, RULES_AT, type CssAttach } from "@/lib/scenario/css-columns"
import { linesInStep } from "@/lib/step/line-time"

import { CssColumnsView } from "./css-columns"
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
  /** Namiesto záložiek dva stĺpce: vľavo HTML s CSS (interné alebo externé), vpravo HTML s Tailwindom. */
  columns?: boolean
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

const CSS_ONLY: readonly SceneTabId[] = ["css"]

/** Kroky s kódom v dvoch stĺpcoch; náhľad beží s CSS, triedy dávajú rovnaký výsledok. */
function ColumnSteps({ scenario, title }: { scenario: CssScenario; title: string }) {
  const { index } = useStep()
  const [attach, setAttach] = useState<CssAttach>("internal")
  const columns = useMemo(() => cssColumns(scenario), [scenario])
  const state = useScene(scenario, CSS_ONLY, index, false, RULES_AT[attach])
  return (
    <SceneBody
      scenario={scenario}
      state={state}
      title={title}
      code={
        <CssColumnsView
          title={title}
          columns={columns}
          attach={attach}
          onAttach={setAttach}
          root={state.root}
          onHover={state.highlight}
        />
      }
    />
  )
}

/**
 * Scéna „kód ↔ výsledok“ pre CSS scenár: vľavo `CodePanel`, vpravo náhľad
 * v izolovanom iframe s panelom zmien a vysvetlením, dole ovládanie krokov.
 * Sama nič nepočíta: kroky aplikuje `useCssScene`, prepojenie hovera a
 * kliknutia `useSceneLinking`.
 */
export function Scene({ id, title, scenario, tabs, columns }: SceneProps) {
  const tabIds = tabs ?? defaultTabs(scenario)
  return (
    <div className="my-6">
      <StepPlayer
        scene={id}
        steps={scenario.steps}
        linesAt={(i) => linesInStep(scenario.code.css, i) || linesInStep(scenario.code.html, i)}
        label={title}
        tools={<ShortcutsHelp codeToggle={!columns && tabIds.includes("tailwind")} />}
      >
        {columns ? (
          <ColumnSteps scenario={scenario} title={title} />
        ) : (
          <Steps scenario={scenario} tabIds={tabIds} title={title} />
        )}
      </StepPlayer>
    </div>
  )
}
