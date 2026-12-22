import type { ModelScenario } from "@/lib/scenario/model"

import { ModelPlayer } from "./model-player"

/** Props scény nad modelom. */
export type ModelSceneProps<S> = {
  /** Id scény, tvorí hash `#krok-<id>-<n>`. */
  id: string
  /** Prístupný názov scény. */
  title: string
  /** Scenár z `modelScenario`. */
  scenario: ModelScenario<S>
}

/** Scéna nad modelom. Do prehliadača posiela iba dáta: `verify` patrí testom. */
export function ModelScene<S>({ scenario, ...props }: ModelSceneProps<S>) {
  const { verify, ...data } = scenario
  void verify
  return <ModelPlayer {...props} scenario={data} />
}
