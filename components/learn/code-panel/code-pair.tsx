import type { CodePane } from "@/lib/scenario/model"

import { CodePanel } from "./code-panel"

/** Props dvoch kódov vedľa seba. */
export type CodePairProps = {
  /** Názov scény do prístupného názvu panelov. */
  title: string
  panes: readonly CodePane[]
}

/** Celé kódy vedľa seba (v úzkom priestore pod sebou); krok zvýrazní riadky vo všetkých. */
export function CodePair({ title, panes }: CodePairProps) {
  return (
    <div data-code-pair className="@container h-full">
      <div className="grid h-full min-w-0 auto-rows-fr gap-2 @lg:grid-cols-2 @lg:gap-0 @lg:divide-x">
        {panes.map(({ label, code, source }) => (
          <div key={label} className="min-h-0 min-w-0">
            <CodePanel label={`Kód ${label}: ${title}`} tabs={[{ id: "html", label, code, copy: source, followFocus: true }]} />
          </div>
        ))}
      </div>
    </div>
  )
}
