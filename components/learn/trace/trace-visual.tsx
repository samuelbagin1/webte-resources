import type { MemoryState } from "@/lib/scenario/trace-memory"
import type { ScopeState } from "@/lib/scenario/trace-scope"

import { MemoryDiagram } from "../memory-diagram/memory-diagram"
import { ScopeDiagram } from "../scope-diagram/scope-diagram"

/** Stav pred a po kroku v tvare, ktorý pozná vizualizér. */
export type TraceVisualProps = {
  view: string
  state: unknown
  previous: unknown
  declarations: Record<string, string>
}

/** Register vizualizérov trace scény; nový pohľad pridá jednu položku. */
const VISUALS: Record<string, (props: TraceVisualProps) => React.ReactNode> = {
  memory: ({ state, previous, declarations }) => (
    <MemoryDiagram state={state as MemoryState} previous={previous as MemoryState} declarations={declarations} />
  ),
  scope: ({ state, previous }) => <ScopeDiagram state={state as ScopeState} previous={previous as ScopeState} />,
}

/** Vykreslí vizualizér podľa `view` scenára. */
export function TraceVisual(props: TraceVisualProps) {
  return VISUALS[props.view]?.(props) ?? null
}
