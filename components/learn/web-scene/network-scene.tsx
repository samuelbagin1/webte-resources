"use client"

import { useState } from "react"

import { Badge } from "@/components/ui/badge"
import type { NetworkPacket } from "@/lib/network/http"
import { packetKey, type NetworkScenario } from "@/lib/scenario/network"
import { linesInStep } from "@/lib/step/line-time"
import type { WebPreviewFiles } from "@/lib/scenario/web-preview"

import { rowText } from "../change-log"
import { CodePanel } from "../code-panel/code-panel"
import { Explain } from "../explain"
import { NetworkWire } from "../network/network-wire"
import { WaterfallView } from "../network/waterfall-view"
import { SceneLayout } from "../scene-layout"
import { ShortcutsHelp } from "../shortcuts-help"
import { StepLog } from "../step-log"
import { StepPlayer } from "../step-player/step-player"
import { useStep } from "../step-player/use-step"
import { WebPreview } from "./web-preview"

/** Props sieťovej scény z dát `networkScenario`. */
export type NetworkSceneProps = {
  id: string
  title: string
  scenario: NetworkScenario
  page?: WebPreviewFiles
}

function useMessageFocus(scenario: NetworkScenario, shown: number) {
  const [selection, setSelection] = useState<{
    step: number
    packet: NetworkPacket
  }>()
  const [hover, setHover] = useState<{ step: number; line: number | null }>()
  const selected = selection?.step === shown ? selection.packet : undefined
  const hovered = hover?.step === shown ? hover.line : null
  const packets = scenario.steps[shown].packets ?? []
  const active =
    packets.find(
      (p) =>
        hovered !== null &&
        scenario.messageLines[packetKey(p)].includes(hovered)
    ) ?? selected
  const lines = selected && scenario.messageLines[packetKey(selected)]
  const focusAt = scenario.code.focusAt.map((focus, i) =>
    i === shown && lines ? lines : focus
  )
  return {
    active,
    packets,
    code: { ...scenario.code, focusAt },
    select: (packet: NetworkPacket) => setSelection({ step: shown, packet }),
    hoverLine: (line: number | null) => setHover({ step: shown, line }),
  }
}

/** Riadky panelu zmien pre krok. */
function rowsOf(step: NetworkScenario["steps"][number]) {
  return step.changes.map((change) => ({
    ...change,
    prop: change.label,
    selector: "",
    count: 1,
  }))
}

function NetworkBody({ scenario, page, title }: Omit<NetworkSceneProps, "id">) {
  const { index: shown } = useStep()
  const focus = useMessageFocus(scenario, shown)
  const step = scenario.steps[shown]
  const rows = rowsOf(step)
  return (
    <>
      <SceneLayout
        code={
          <CodePanel
            tabs={[{ id: "http", code: focus.code, followFocus: true }]}
            step={shown}
            label={`Kód: ${title}`}
            onLineHover={focus.hoverLine}
          />
        }
        result={
          <div className="grid min-w-0 gap-2">
            <NetworkResult
              scenario={scenario}
              shown={shown}
              page={page}
              focus={focus}
            />
          </div>
        }
        aside={
          <>
            <StepLog rows={rows} entryAt={(i) => ({ rows: rowsOf(scenario.steps[i]) })} />
            <Explain text={step.explain} />
          </>
        }
      />
      <p className="sr-only" aria-live="polite">
        {`Krok ${shown + 1}. ${rows.map(rowText).join(". ")}`}
      </p>
    </>
  )
}

function NetworkResult({
  scenario,
  shown,
  page,
  focus,
}: Pick<NetworkSceneProps, "scenario" | "page"> & {
  shown: number
  focus: ReturnType<typeof useMessageFocus>
}) {
  const view = scenario.steps[shown].view
  function selectExchange(exchange: string) {
    const lines =
      scenario.messageLines[packetKey({ exchange, part: "response" })]
    const part =
      lines && scenario.code.introducedAt[lines[0]] <= shown
        ? "response"
        : "request"
    focus.select({ exchange, part })
  }
  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="outline">Simulácia</Badge>
        <span className="text-xs text-muted-foreground">
          Pevné časy · bez sieťových požiadaviek ukážky
        </span>
      </div>
      <div className="rounded-md border bg-muted px-3 py-2 font-mono text-xs wrap-anywhere">
        <span className="sr-only">Adresa stránky: </span>
        {scenario.url}
      </div>
      {page && view === "page" && <WebPreview files={page} />}
      {view !== "page" && (
        <NetworkWire
          key={shown}
          exchanges={scenario.exchanges}
          packets={focus.packets}
          selected={focus.active}
          onSelect={focus.select}
        />
      )}
      {view && (
        <WaterfallView
          timings={scenario.timings[shown]}
          selectedId={focus.active?.exchange}
          onSelect={selectExchange}
        />
      )}
    </>
  )
}

/** Scéna s HTTP textom, prenosom správ a časovou osou deterministickej simulácie. */
export function NetworkScene({ id, ...props }: NetworkSceneProps) {
  return (
    <div className="my-6" data-scene="network">
      <StepPlayer
        scene={id}
        steps={props.scenario.steps}
        linesAt={(i) => linesInStep(props.scenario.code, i)}
        label={props.title}
        tools={<ShortcutsHelp codeToggle={false} />}
      >
        <NetworkBody {...props} />
      </StepPlayer>
    </div>
  )
}
