"use client"

import { useState } from "react"

import type { DomSnapshot } from "@/lib/dom/types"
import type { DomScenario } from "@/lib/scenario/dom"

import { CodePanel, type CodePanelTab } from "../code-panel/code-panel"
import { SceneLayout } from "../scene-layout"
import { ShortcutsHelp } from "../shortcuts-help"
import { StepPlayer } from "../step-player/step-player"
import { useStep } from "../step-player/use-step"
import { useReveal } from "../use-reveal"
import { DomParserControls } from "./dom-parser-controls"
import { DomStage } from "./dom-stage"
import { useDomLinking } from "./use-dom-linking"
import { useDomStep } from "./use-dom-step"

type Props = { id: string; title: string; scenario: DomScenario }

function sceneData(scenario: DomScenario, index: number, formatted: boolean, snapshot?: DomSnapshot) {
  const tabs: CodePanelTab[] = [{ id: "html", code: scenario.code }]
  const focusOf = (binding?: string) => (binding && snapshot?.values[binding]?.nodes) || []
  if (scenario.mode === "parser") {
    const frame = scenario.frames[index]
    return { tabs, html: "", focus: snapshot?.focus ?? [], parser: true, stack: frame?.stack }
  }
  const html = formatted ? scenario.formatted ?? scenario.html : scenario.html
  tabs[0] = { id: "js", code: scenario.code }
  tabs.push({ id: "html", code: { lines: html.split("\n"), introducedAt: [] } })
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

function Body({ scenario, title }: Omit<Props, "id">) {
  const { index } = useStep()
  const meta = scenario.steps[index]
  const { gated, resolved, resolve } = useReveal(index, !!meta.predict)
  const [formatted, setFormatted] = useState(false)
  const [replay, setReplay] = useState(0)
  const at = gated ? index - 1 : index
  const parser = useParserPosition(scenario, at)
  const preview = useDomStep(scenario, at, formatted, replay, parser.token)
  const { tabs, html, focus, goal, format, stack, parser: isParser } = sceneData(scenario, at, formatted, preview.shown?.snapshot)
  const { root, hover, select } = useDomLinking(preview, scenario, at, focus, html)
  const prediction = meta.predict && { predict: meta.predict, resolved, onResolve: resolve }

  return <SceneLayout code={
    <div ref={root}><CodePanel tabs={tabs} label={`Kód: ${title}`} onTabLineHover={hover} /></div>
  } result={
    <DomStage title={title} preview={preview} gated={gated} lab={scenario.mode === "js" ? scenario.lab : undefined}
      parserControls={gated ? undefined : parser.control}
      prediction={prediction} predictionId={meta.id} goal={goal}
      formatting={format ? { checked: formatted, set: setFormatted } : undefined}
      panel={{ focus, result: scenario.steps[at]?.result, parser: isParser, explain: meta.explain, initial: at === 0,
        complete: at === scenario.steps.length - 1 && parser.token === undefined, onSelect: select, onReplay: () => setReplay((n) => n + 1), stack: parser.token === undefined ? stack : undefined }} />
  } />
}

/** DOM scéna v MDX. Prehráva zdroj lekcie od nuly v izolovanom náhľade. */
export function DomScene({ id, ...props }: Props) {
  return (
    <div className="my-6" data-scene="dom">
      <StepPlayer scene={id} steps={props.scenario.steps} label={props.title} tools={<ShortcutsHelp codeToggle={false} />}>
        <Body {...props} />
      </StepPlayer>
    </div>
  )
}
