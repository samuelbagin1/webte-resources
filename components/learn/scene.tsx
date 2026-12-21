"use client"

import { rowText } from "./change-log"
import { NthBadges } from "./nth/nth-badges"
import { NthRuler } from "./nth/nth-ruler"
import { CodePanel } from "./code-panel/code-panel"
import { Sandbox } from "./sandbox/sandbox"
import { SceneLayout } from "./scene-layout"
import { SceneResult } from "./scene-result"
import { ShortcutsHelp } from "./shortcuts-help"
import { StepPlayer } from "./step-player/step-player"
import { useCodeToggleKey } from "./use-code-toggle-key"
import type { NthOverlayState } from "./use-nth-overlay"
import { useScene } from "./use-scene"
import type { ChangeRows } from "@/lib/diff/style-diff"
import type { SceneTabId } from "./use-scene"
import type { CssScenario } from "@/lib/scenario/css"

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

function defaultTabs(scenario: CssScenario): SceneTabId[] {
  return scenario.hasTailwind ? ["css", "tailwind", "html"] : ["css", "html"]
}

/** Text pre čítače obrazovky: názov kroku a čo sa zmenilo. */
function announcement(
  index: number,
  title: string,
  gated: boolean,
  changes: ChangeRows | null
): string {
  const head = `Krok ${index + 1}: ${title}.`
  if (gated) return `${head} Najprv odpovedz na otázku.`
  if (!changes) return head
  if (changes.isEmpty) return `${head} Bez viditeľnej zmeny.`
  return `${head} ${changes.rows.map(rowText).join("; ")}`
}

function Preview({
  sandbox,
  title,
  badges,
}: {
  sandbox: ReturnType<typeof useScene>["sandbox"]
  title: string
  badges: NthOverlayState["badges"]
}) {
  return (
    <div className="relative" data-sandbox-ready={sandbox.ready}>
      <Sandbox
        iframeRef={sandbox.iframeRef}
        srcdoc={sandbox.srcdoc}
        title={`Náhľad: ${title}`}
        className="h-72 w-full rounded-lg border bg-white"
      />
      <NthBadges badges={badges} />
    </div>
  )
}

function NthVisual({ nth }: { nth: NthOverlayState }) {
  if (!nth.spec) return null
  return (
    <NthRuler
      formula={nth.spec.formula}
      count={nth.count}
      fromEnd={nth.spec.fromEnd}
      source={nth.spec.source}
    />
  )
}

function SceneBody({
  scenario,
  tabIds,
  title,
}: {
  scenario: CssScenario
  tabIds: readonly SceneTabId[]
  title: string
}) {
  const {
    index,
    meta,
    sandbox,
    tabs,
    root,
    onLineHover,
    changes,
    nth,
    error,
    gated,
    resolved,
    resolve,
  } = useScene(scenario, tabIds)
  const scene = useCodeToggleKey(tabIds)
  return (
    <div ref={scene} className="contents">
      <SceneLayout
        code={
          <div ref={root}>
            <CodePanel
              tabs={tabs}
              label={`Kód: ${title}`}
              onLineHover={onLineHover}
            />
          </div>
        }
        result={
          <SceneResult
            preview={
              <Preview sandbox={sandbox} title={title} badges={nth.badges} />
            }
            visual={<NthVisual nth={nth} />}
            step={meta}
            gated={gated}
            resolved={resolved}
            onResolve={resolve}
            changes={changes}
            error={error}
          />
        }
      />
      <p aria-live="polite" className="sr-only">
        {announcement(index, meta.title, gated, changes)}
      </p>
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
        label={title}
        tools={<ShortcutsHelp codeToggle={tabIds.includes("tailwind")} />}
      >
        <SceneBody scenario={scenario} tabIds={tabIds} title={title} />
      </StepPlayer>
    </div>
  )
}
