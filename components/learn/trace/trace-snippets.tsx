import type { OrderQuestion } from "@/lib/scenario/order-question"
import type { TraceScenario } from "@/lib/scenario/trace"

import { SnippetTabs } from "./snippet-tabs"

/** Jeden úryvok: záložka s vlastnou trace scénou. */
export type TraceSnippet<S = unknown> = {
  id: string
  label: string
  scenario: TraceScenario<S>
  /** Predpoveď poradia výpisov nad scénou úryvku. */
  order?: OrderQuestion
}

/** Props prepínača úryvkov. */
export type TraceSnippetsProps<S> = {
  /** Spoločný prefix id scén: hash je `#krok-<id>-<úryvok>-<n>`. */
  id: string
  title: string
  snippets: readonly TraceSnippet<S>[]
}

/** Trace scény vyberané záložkami; do prehliadača idú iba dáta bez `verify`. */
export function TraceSnippets<S>({ snippets, ...props }: TraceSnippetsProps<S>) {
  const data = snippets.map(({ scenario, ...snippet }) => {
    const { verify, ...rest } = scenario
    void verify
    return { ...snippet, scenario: rest }
  })
  return <SnippetTabs {...props} snippets={data} />
}
