"use client"

import { controlValue } from "@/lib/edit/controls"
import { declaredValue } from "@/lib/edit/edits"
import { mediaQueries } from "@/lib/css/media"
import type { CssScenario } from "@/lib/scenario/types"

import { rowText } from "./change-log"
import { ContentControls } from "./controls/content-controls"
import { CodePanel } from "./code-panel/code-panel"
import { PropertyControls } from "./controls/property-controls"
import { Overlay } from "./overlay/overlay"
import { Preview } from "./preview"
import { SceneLayout } from "./scene-layout"
import { SceneResult } from "./scene-result"
import { useDebounced } from "./use-debounced"
import type { useScene } from "./use-scene"

/** Stav scény z `useScene`. */
type State = ReturnType<typeof useScene>

function Controls({
  scenario,
  state,
}: {
  scenario: CssScenario
  state: State
}) {
  const { edit, index, gated, tailwind } = state
  if (gated) return null
  const css = scenario.css[index]
  const edits = tailwind
    ? // Vypnuté deklarácie v záložke Tailwind neexistujú.
      { values: edit.edits.values, off: [] }
    : edit.edits
  return (
    <>
      <ContentControls
        switches={scenario.switches}
        counters={scenario.counters}
        flags={edit.edits.flags ?? {}}
        tailwind={tailwind}
        onChange={edit.setFlag}
      />
      <PropertyControls
        controls={scenario.controls}
        values={scenario.controls.map((c) => controlValue(c, css, edits))}
        tailwind={tailwind}
        onChange={(c, value) => edit.setValue(c.selector, c.prop, value)}
      />
    </>
  )
}

/** Panel kódu s políčkami a ťahateľnými číslami záložky CSS. */
function Code({
  scenario,
  state,
  title,
}: {
  scenario: CssScenario
  state: State
  title: string
}) {
  const { tabs, edit, root, onLineHover, index } = state
  const withEdits = tabs.map((tab) => {
    if (tab.id === "tailwind") return { ...tab, code: edit.twCode }
    if (tab.id !== "css" || !edit.cssCode) return tab
    const { code, refs, copy } = edit.cssCode
    return {
      ...tab,
      code,
      copy,
      edit: {
        refs,
        numbers: scenario.numbers,
        toggles: scenario.toggles,
        onValue: edit.setValue,
        onReset: (selector: string, prop: string) =>
          edit.setValue(
            selector,
            prop,
            declaredValue(scenario.css[index], selector, prop) ?? ""
          ),
        onToggle: edit.toggle,
      },
    }
  })
  return (
    <div ref={root}>
      <CodePanel
        tabs={withEdits}
        label={`Kód: ${title}`}
        onLineHover={onLineHover}
      />
    </div>
  )
}

/** Text pre čítače obrazovky: názov kroku a čo sa zmenilo. */
function announcement(state: State, playground?: boolean): string {
  const { index, meta, gated, edit } = state
  const changes = edit.active ? state.edited : state.changes
  const head = playground ? "" : `Krok ${index + 1}: ${meta.title}. `
  if (gated) return `${head}Najprv odpovedz na otázku.`
  if (!changes || (playground && !edit.active)) return head
  if (changes.isEmpty) return `${head}Bez viditeľnej zmeny.`
  return `${head}${changes.rows.map(rowText).join("; ")}`
}

/** Ťahanie mení hodnoty rýchlo; oznámi sa až ustálený stav. */
function Announcement({ text }: { text: string }) {
  return (
    <p aria-live="polite" className="sr-only">
      {useDebounced(text, 500)}
    </p>
  )
}

/** Telo scény aj ihriska: kód vľavo, výsledok vpravo, oznámenie pre čítače. */
export function SceneBody({
  scenario,
  state,
  title,
  playground,
}: {
  scenario: CssScenario
  state: State
  title: string
  playground?: boolean
}) {
  const { meta, sandbox, changes, overlay, error, gated, edit } = state
  const { viewport } = state
  const resized = viewport.userWidth !== undefined
  const edited = edit.active
    ? { changes: state.edited, onReset: edit.reset }
    : undefined
  return (
    <>
      <SceneLayout
        code={<Code scenario={scenario} state={state} title={title} />}
        result={
          <Overlay context={overlay}>
            {({ layer, details }) => (
              <SceneResult
                preview={
                  <Preview
                    sandbox={sandbox}
                    title={title}
                    layer={layer}
                    viewport={viewport}
                    queries={mediaQueries(gated ? "" : overlay.css)}
                  />
                }
                controls={
                  <Controls scenario={scenario} state={state} />
                }
                details={details}
                // Výpočet kroku platí pre šírku kroku.
                step={resized ? { ...meta, math: undefined } : meta}
                gated={gated}
                resized={resized}
                resolved={state.resolved}
                onResolve={state.resolve}
                changes={changes}
                edited={edited}
                playground={playground}
                error={error}
              />
            )}
          </Overlay>
        }
      />
      <Announcement text={announcement(state, playground)} />
    </>
  )
}
