"use client"

import { useState } from "react"

import { domStepRows } from "@/lib/diff/dom-step-rows"
import type { DomSnapshot } from "@/lib/dom/types"
import type { DomScenario } from "@/lib/scenario/dom"
import { linesInStep } from "@/lib/step/line-time"

import type { CodePanelTab } from "../code-panel/code-panel"
import { SceneLayout } from "../scene-layout"
import { ShortcutsHelp } from "../shortcuts-help"
import { StepPlayer } from "../step-player/step-player"
import { useStep } from "../step-player/use-step"
import { DomCode } from "./dom-code"
import { DomParserControls } from "./dom-parser-controls"
import { DomReading } from "./dom-reading"
import { DomStage } from "./dom-stage"
import { DomTools } from "./dom-tools"
import { useDomLinking } from "./use-dom-linking"
import { useDomStep } from "./use-dom-step"

type Props = { id: string; title: string; scenario: DomScenario }

function sceneData(scenario: DomScenario, index: number, formatted: boolean, snapshot?: DomSnapshot) {
  const tabs: CodePanelTab[] = [{ id: "html", code: scenario.code }]
  const focusOf = (binding?: string) => (binding && snapshot?.values[binding]?.nodes) || []
  if (scenario.mode === "parser") {
    const frame = scenario.frames[index]
    return { tabs, html: "", focus: snapshot?.focus ?? [], stack: frame?.stack }
  }
  const html = formatted ? scenario.formatted ?? scenario.html : scenario.html
  // HTML je na stránke od začiatku, kroky pridávajú iba JavaScript.
  const lines = html.split("\n")
  tabs[0] = { id: "html", code: { lines, introducedAt: lines.map(() => -1) } }
  tabs.push({ id: "js", code: scenario.code })
  return { tabs, html, focus: focusOf(scenario.blocks[index]?.focus), goal: scenario.navigation?.goal, format: !!scenario.formatted }
}

function useParserPosition(scenario: DomScenario, index: number) {
  const [selected, setSelected] = useState<{ index: number; position: number }>()
  const tokens = scenario.mode === "parser" ? scenario.frames[index]?.tokens : undefined
  const position = selected?.index === index ? selected.position : tokens?.length
  const partial = position !== tokens?.length
  return {
    token: partial ? position : undefined,
    control: tokens && position !== undefined && <DomParserControls tokens={tokens} position={position}
      change={(value) => setSelected({ index, position: value })} />,
  }
}

/** Riadky zmien kroku a zmenené uzly; bez riadkov, kým sa náhľad neodmeria. */
function stepReading(scenario: DomScenario, index: number, whole: boolean, shown: ReturnType<typeof useDomStep>["shown"]) {
  if (!shown) return { rows: undefined, changed: [] }
  return domStepRows(shown, {
    parser: scenario.mode === "parser", initial: index === 0, result: scenario.steps[index].result,
    complete: index === scenario.steps.length - 1 && whole,
    liveStructure: scenario.mode === "js" && scenario.lab === "console",
  })
}

function Body({ scenario, title }: Omit<Props, "id">) {
  const { index } = useStep()
  const meta = scenario.steps[index]
  const [formatted, setFormatted] = useState(false)
  const [replay, setReplay] = useState(0)
  const parser = useParserPosition(scenario, index)
  const preview = useDomStep(scenario, index, formatted, replay, parser.token)
  const { tabs, html, focus, goal, format, stack } = sceneData(scenario, index, formatted, preview.shown?.snapshot)
  const { root, hover, select } = useDomLinking(preview, scenario, index, focus, html)
  const lab = scenario.mode === "js" ? scenario.lab : undefined
  const whole = parser.token === undefined
  const restart = () => setReplay((n) => n + 1)
  const reset = () => {
    preview.forget()
    restart()
  }
  const edited = !!preview.shown?.liveBefore
  const reading = stepReading(scenario, index, whole, preview.shown)

  return <SceneLayout code={
    <div ref={root} className="h-full"><DomCode tabs={tabs} label={`Kód: ${title}`} onTabLineHover={hover} /></div>
  } result={
    <DomStage title={title} preview={preview} onRetry={restart} />
  } tools={
    <DomTools preview={preview} lab={lab}
      parserControls={parser.control} goal={goal} focus={focus} changed={reading.changed} onSelect={select}
      formatting={format ? { checked: formatted, set: setFormatted } : undefined}
      stack={whole ? stack : undefined} />
  } aside={
    <DomReading rows={reading.rows} failed={preview.failed} explain={meta.explain}
      edited={edited}
      onReplay={edited || preview.shown?.restored ? reset : undefined} />
  } />
}

/** DOM scéna v MDX. Prehráva zdroj lekcie od nuly v izolovanom náhľade. */
export function DomScene({ id, ...props }: Props) {
  return (
    <div className="my-6" data-scene="dom">
      <StepPlayer scene={id} steps={props.scenario.steps} linesAt={(i) => linesInStep(props.scenario.code, i)} label={props.title} tools={<ShortcutsHelp codeToggle={false} />}>
        <Body {...props} />
      </StepPlayer>
    </div>
  )
}
