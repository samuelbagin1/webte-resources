import type { ModelScenario } from "@/lib/scenario/model"

import { ModelTabs } from "./model-tabs"

/** Props scén vyberaných záložkami. */
export type ModelSnippetsProps<S> = {
  /** Spoločný prefix id scén: hash je `#krok-<id>-<záložka>-<n>`. */
  id: string
  title: string
  snippets: readonly { id: string; label: string; scenario: ModelScenario<S> }[]
}

/** Scény nad modelom v záložkách; do prehliadača idú iba dáta bez `verify`. */
export function ModelSnippets<S>({ snippets, ...props }: ModelSnippetsProps<S>) {
  const data = snippets.map(({ scenario, ...snippet }) => {
    const { verify, ...rest } = scenario
    void verify
    return { ...snippet, scenario: rest }
  })
  return <ModelTabs {...props} snippets={data} />
}
