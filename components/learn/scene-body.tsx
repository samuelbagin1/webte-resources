"use client"

import type { ReactNode } from "react"

import { controlValue } from "@/lib/edit/controls"
import { declaredValue } from "@/lib/edit/edits"
import { mediaQueries } from "@/lib/css/media"
import type { CssScenario } from "@/lib/scenario/types"

import { rowText } from "./change-log"
import { ContentControls } from "./controls/content-controls"
import { CodePanel, type CodePanelTab } from "./code-panel/code-panel"
import { PropertyControls } from "./controls/property-controls"
import { Overlay } from "./overlay/overlay"
import { Preview } from "./preview"
import { SceneLayout } from "./scene-layout"
import { SceneNotes, SceneResult } from "./scene-result"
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
  const { edit, index, tailwind } = state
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

/** CSS a pod ním HTML; na mobile má každý blok prirodzenú výšku. */
function StackedCode({
  scenario,
  state,
  title,
  css,
}: {
  scenario: CssScenario
  state: State
  title: string
  css: readonly CodePanelTab[]
}) {
  const { root, onLineHover, highlight, htmlPaths } = state
  return (
    <div ref={root} className="flex h-full flex-col gap-2 md:gap-0 md:divide-y">
      <div className="min-h-0 md:flex-1">
        <CodePanel tabs={css} label={`Kód CSS: ${title}`} onLineHover={onLineHover} />
      </div>
      <div className="min-h-0 md:max-h-1/2">
        <CodePanel
          tabs={[{ id: "html", code: scenario.code.html }]}
          label={`Kód HTML: ${title}`}
          onLineHover={(line) => highlight(line === null ? null : htmlPaths[line])}
        />
      </div>
    </div>
  )
}

/** Panel kódu s políčkami a ťahateľnými číslami záložky CSS. */
function Code({
  scenario,
  state,
  title,
  stacked,
}: {
  scenario: CssScenario
  state: State
  title: string
  stacked?: boolean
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
  if (stacked) return <StackedCode scenario={scenario} state={state} title={title} css={withEdits} />
  return (
    <div ref={root} className="h-full">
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
  const { index, meta, edit } = state
  const changes = edit.active ? state.edited : state.changes
  const head = playground ? "" : `Krok ${index + 1}: ${meta.title}. `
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

/** Pravítko `nth` je pod náhľadom, lebo tabuľka potrebuje celú šírku. */
const hasRuler = (scenario: CssScenario) => scenario.overlay === "nth"

/** Dva stĺpce kódu; ihrisko a pravítko `nth` pod náhľadom potrebujú vyšší výsledok. */
const columnsLayout = (tallResult?: boolean) => (tallResult ? "lab" : "columns")

/** Telo scény aj ihriska: kód, výsledok, bočný panel a oznámenie pre čítače. */
export function SceneBody({
  scenario,
  state,
  title,
  playground,
  code,
  stacked,
}: {
  scenario: CssScenario
  state: State
  title: string
  playground?: boolean
  /** Vlastné zobrazenie kódu namiesto panela so záložkami. */
  code?: ReactNode
  /** CSS a pod ním HTML v dvoch blokoch namiesto záložiek. */
  stacked?: boolean
}) {
  const { meta, sandbox, changes, overlay, error, edit, viewport } = state
  const resized = viewport.userWidth !== undefined
  const edited = edit.active ? { changes: state.edited, onReset: edit.reset } : undefined
  return (
    <>
      <SceneLayout
        codeLayout={code ? columnsLayout(playground || hasRuler(scenario)) : stacked ? "stacked" : "tabs"}
        code={code ?? <Code scenario={scenario} state={state} title={title} stacked={stacked} />}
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
                    queries={mediaQueries(overlay.css)}
                  />
                }
                controls={<Controls scenario={scenario} state={state} />}
                details={details}
                error={error}
                beside={!!code && !hasRuler(scenario)}
                controlsFirst={!!code && playground}
              />
            )}
          </Overlay>
        }
        aside={
          <SceneNotes
            // Výpočet kroku platí pre šírku kroku.
            step={resized ? { ...meta, math: undefined } : meta}
            changes={changes}
            edited={edited}
            resized={resized}
            playground={playground}
            error={error}
          />
        }
      />
      <Announcement text={announcement(state, playground)} />
    </>
  )
}
