import type { TraceOutput } from "@/lib/scenario/trace"
import type { CallState } from "@/lib/scenario/trace-callbacks"
import type { ChainState } from "@/lib/scenario/trace-chain"
import type { LaneState } from "@/lib/scenario/trace-lanes"
import type { MemoryState } from "@/lib/scenario/trace-memory"
import type { ReachState } from "@/lib/scenario/trace-reach"
import type { ScopeState } from "@/lib/scenario/trace-scope"

import { CallbackFlow } from "../callbacks/callback-flow"
import { CallbackModel } from "../callbacks/callback-model"
import { ChainPipeline } from "../chain/chain-pipeline"
import { LaneBoard } from "../lane-board/lane-board"
import { MemoryDiagram } from "../memory-diagram/memory-diagram"
import { ReachDiagram } from "../reach-diagram/reach-diagram"
import { ScopeDiagram } from "../scope-diagram/scope-diagram"

/** Stav pred a po kroku v tvare, ktorý pozná vizualizér. */
export type TraceVisualProps = {
  view: string
  state: unknown
  previous: unknown
  declarations: Record<string, string>
  /** Výpisy po kroku a počet nových; berie ich pohľad s vlastnou konzolou. */
  log: readonly TraceOutput[]
  added: number
}

/** Pohľady, ktoré konzolu kreslia samy alebo nič nevypisujú. */
const OWN_CONSOLE = new Set(["lanes", "reach"])

/** `true`, keď scéna spoločnú konzolu pod vizualizérom nezobrazuje. */
export const hasOwnConsole = (view: string) => OWN_CONSOLE.has(view)

/** Register vizualizérov trace scény; nový pohľad pridá jednu položku. */
const VISUALS: Record<string, (props: TraceVisualProps) => React.ReactNode> = {
  memory: ({ state, previous, declarations }) => (
    <MemoryDiagram state={state as MemoryState} previous={previous as MemoryState} declarations={declarations} />
  ),
  reach: ({ state, previous }) => <ReachDiagram state={state as ReachState} previous={previous as ReachState} />,
  scope: ({ state, previous }) => <ScopeDiagram state={state as ScopeState} previous={previous as ScopeState} />,
  lanes: ({ state, previous, log, added }) => (
    <LaneBoard state={state as LaneState} previous={previous as LaneState} log={log} added={added} />
  ),
  callbacks: ({ state, previous }) => <CallbackModel state={state as CallState} previous={previous as CallState} />,
  chain: ({ state, previous }) => <ChainPipeline state={state as ChainState} previous={previous as ChainState} />,
}

/** Vykreslí vizualizér podľa `view` scenára. */
export function TraceVisual(props: TraceVisualProps) {
  return VISUALS[props.view]?.(props) ?? null
}

/** Diagramy na spodku bočného panela; väčšina pohľadov ho nemá. */
const DIAGRAMS: Record<string, (props: Pick<TraceVisualProps, "state" | "previous">) => React.ReactNode> = {
  callbacks: ({ state, previous }) => <CallbackFlow state={state as CallState} previous={previous as CallState} />,
}

/** `true`, keď má pohľad diagram v bočnom paneli. */
export const hasDiagram = (view: string) => view in DIAGRAMS

/** Vykreslí diagram bočného panela podľa `view` scenára. */
export function TraceDiagram({ view, ...props }: Pick<TraceVisualProps, "view" | "state" | "previous">) {
  return DIAGRAMS[view]?.(props) ?? null
}
