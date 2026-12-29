import type { ReactNode } from "react"

import { DomConsole } from "./dom-console"
import { DomNavigation } from "./dom-navigation"
import { DomPanel, type DomPanelProps } from "./dom-panel"
import type { useDomStep } from "./use-dom-step"

type Props = Omit<DomPanelProps, "shown" | "navigator"> & {
  preview: ReturnType<typeof useDomStep>
  formatting?: { checked: boolean; set: (checked: boolean) => void }
  goal?: string
  parserControls?: ReactNode
}

function Formatting({ formatting }: Pick<Props, "formatting">) {
  if (!formatting) return null
  return <label className="flex w-fit items-center gap-2 text-sm">
    <input type="checkbox" checked={formatting.checked} onChange={(e) => formatting.set(e.target.checked)} />
    HTML naformátované s odsadením
  </label>
}

function Navigator({ preview, goal }: Pick<Props, "preview"> & { goal: string }) {
  const { shown, navigate } = preview
  if (!shown) return null
  return <DomNavigation cursor={shown.cursor}
    node={shown.snapshot.nodes.find((node) => node.id === shown.cursor.id)}
    goal={goal} move={navigate} />
}

/** Panel vpravo: strom DOM alebo iný vizualizér, navigátor, objekt udalosti, konzola a ovládanie. */
export function DomTools({ preview, formatting, goal, parserControls, ...panel }: Props) {
  const { shown } = preview
  return (
    <>
      <Formatting formatting={formatting} />
      {shown && (
        <DomPanel {...panel} shown={shown}
          navigator={goal ? <Navigator preview={preview} goal={goal} /> : undefined} />
      )}
      {parserControls}
      {panel.lab === "console" && shown && <DomConsole key={shown.id} run={preview.command} />}
    </>
  )
}
