import type { TraceOutput } from "@/lib/scenario/trace"
import type { ChainState } from "@/lib/scenario/trace-chain"
import type { LaneState } from "@/lib/scenario/trace-lanes"
import type { MemoryState } from "@/lib/scenario/trace-memory"
import type { ReachState } from "@/lib/scenario/trace-reach"
import type { ScopeState } from "@/lib/scenario/trace-scope"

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
  chain: ({ state, previous }) => <ChainPipeline state={state as ChainState} previous={previous as ChainState} />,
}

/** Vykreslí vizualizér podľa `view` scenára. */
export function TraceVisual(props: TraceVisualProps) {
  return VISUALS[props.view]?.(props) ?? null
}
