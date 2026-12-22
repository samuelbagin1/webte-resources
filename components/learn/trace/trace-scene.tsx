import type { TraceScenario } from "@/lib/scenario/trace"

import { TracePlayer } from "./trace-player"

/** Props trace scény. */
export type TraceSceneProps<S> = {
  /** Id scény, tvorí hash `#krok-<id>-<n>`. */
  id: string
  /** Prístupný názov scény. */
  title: string
  /** Scenár z `traceScenario`. */
  scenario: TraceScenario<S>
}

/**
 * Scéna nad trace scenárom. Renderuje sa na serveri a do prehliadača posiela
 * iba dáta: funkcia `verify` patrí testom.
 */
export function TraceScene<S>({ scenario, ...props }: TraceSceneProps<S>) {
  const { verify, ...data } = scenario
  void verify
  return <TracePlayer {...props} scenario={data} />
}
