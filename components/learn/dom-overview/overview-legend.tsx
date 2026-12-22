import { KIND_NAMES } from "@/lib/dom/overview-facts"
import type { OverviewKind } from "@/lib/scenario/dom-overview"
import { cn } from "@/lib/utils"

import { KIND_STYLES } from "./overview-node"

const KINDS: OverviewKind[] = ["object", "document", "element", "text", "comment"]

/** Legenda druhov uzlov: rovnaký tvar a farba ako v grafe. */
export function OverviewLegend() {
  return (
    <ul aria-label="Legenda" className="flex flex-wrap justify-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
      {KINDS.map((kind) => (
        <li key={kind} className="flex items-center gap-1.5">
          <span aria-hidden="true" className={cn("inline-block h-3 w-5 border", KIND_STYLES[kind])} />
          {KIND_NAMES[kind]}
        </li>
      ))}
    </ul>
  )
}
