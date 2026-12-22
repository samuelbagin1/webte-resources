import type { ComponentProps, ReactNode } from "react"

import { Predict } from "../predict"
import { Sandbox } from "../sandbox/sandbox"
import { DomNavigation } from "./dom-navigation"
import { DomPanel, type DomPanelProps } from "./dom-panel"
import type { useDomStep } from "./use-dom-step"

type Props = {
  title: string
  preview: ReturnType<typeof useDomStep>
  gated: boolean
  prediction?: ComponentProps<typeof Predict>
  predictionId: string
  formatting?: { checked: boolean; set: (checked: boolean) => void }
  goal?: string
  parserControls?: ReactNode
  panel: Omit<DomPanelProps, "shown" | "skipRows" | "navigator">
}

function Formatting({ formatting, gated }: Pick<Props, "formatting" | "gated">) {
  if (!formatting || gated) return null
  return <label className="flex w-fit items-center gap-2 text-sm">
    <input type="checkbox" checked={formatting.checked} onChange={(e) => formatting.set(e.target.checked)} />
    HTML naformátované s odsadením
  </label>
}

function Navigator({ gated, preview, goal }: Pick<Props, "gated" | "preview" | "goal">) {
  const { shown, navigate } = preview
  if (gated || !shown || !goal) return null
  return <DomNavigation cursor={shown.cursor}
    node={shown.snapshot.nodes.find((node) => node.id === shown.cursor.id)}
    goal={goal} move={navigate} />
}

/** Náhľad DOM scény a výsledky v poradí od stromu po doplňujúce ovládanie. */
export function DomStage(props: Props) {
  const { title, preview, panel, gated, prediction, predictionId } = props
  const { shown, failed, iframeRef, srcdoc } = preview
  const height = Math.min(148, Math.max(28, shown?.height ?? 64))
  return (
    <div className="@container flex min-w-0 flex-col gap-2">
      {prediction && (
        <div className={gated ? undefined : "order-last"}>
          <Predict key={predictionId} {...prediction} />
        </div>
      )}
      <div data-sandbox-ready={!!shown} className="overflow-hidden rounded-xl border bg-card">
        <Sandbox iframeRef={iframeRef} srcdoc={srcdoc} title={`Náhľad: ${title}`}
          className="block w-full bg-white" style={{ height }} />
      </div>
      {failed && <p role="status">Náhľad sa nepodarilo načítať.</p>}
      <Formatting formatting={props.formatting} gated={gated} />
      <DomPanel {...panel} shown={shown} skipRows={gated || failed}
        navigator={props.goal && !gated ? <Navigator gated={gated} preview={preview} goal={props.goal} /> : undefined} />
      {props.parserControls}
    </div>
  )
}
