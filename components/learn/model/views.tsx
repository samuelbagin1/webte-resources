import type { ReactNode } from "react"

import type { BlockingState, EchoState, FetchState } from "@/lib/scenario/model-states"
import type { CompareState } from "@/lib/scenario/compare"
import type { ChainState } from "@/lib/scenario/trace-chain"

import { ChainPipeline } from "../chain/chain-pipeline"
import { BlockingTimelines } from "../request/blocking-timelines"
import { FetchStage } from "../request/fetch-stage"
import { FetchTiming } from "../request/fetch-timing"
import { ServerEcho } from "../request/server-echo"
import { SvgCanvasStage } from "../svg-canvas/svg-canvas-stage"

/** Stav po kroku a pred ním. */
export type ModelViewProps = { state: unknown; previous: unknown }

type ModelView = {
  /** Hlavný vizuál nad panelom zmien. */
  Main: (props: ModelViewProps) => ReactNode
  /** Doplnok pod vysvetlením. */
  Extra?: (props: ModelViewProps) => ReactNode
}

/** Cesta požiadavky. */
function Fetch({ state }: ModelViewProps) {
  return <FetchStage state={state as FetchState} />
}

/** Latencia a časová os. */
function Timing({ state }: ModelViewProps) {
  return <FetchTiming state={state as FetchState} />
}

/** Časové osi. */
function Blocking({ state }: ModelViewProps) {
  return <BlockingTimelines state={state as BlockingState} />
}

/** Simulácia servera. */
function Echo({ state }: ModelViewProps) {
  return <ServerEcho state={state as EchoState} />
}

/** Články postupu. */
function Chain({ state, previous }: ModelViewProps) {
  return <ChainPipeline state={state as ChainState} previous={previous as ChainState} />
}

/** Kruh v SVG a na canvase. */
function Compare({ state }: ModelViewProps) {
  const { html, code, listeners } = state as CompareState
  return <SvgCanvasStage key={code} html={html} code={code} clickable={listeners} />
}

/** Register vizualizérov scény nad modelom; nový pohľad pridá jednu položku. */
export const MODEL_VIEWS: Record<string, ModelView> = {
  fetch: { Main: Fetch, Extra: Timing },
  blocking: { Main: Blocking },
  echo: { Main: Echo },
  chain: { Main: Chain },
  "svg-canvas": { Main: Compare },
}
