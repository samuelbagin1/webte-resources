import { NthBadges } from "../nth/nth-badges"
import { NthRuler } from "../nth/nth-ruler"

import { useNthOverlay } from "./use-nth-overlay"
import type { OverlayProps } from "./use-overlay-data"

/** Prekrytie `nth`: odznaky poradia nad prvkami a `NthRuler` za vysvetlením. */
export function NthOverlay({ context, children }: OverlayProps) {
  const data = useNthOverlay(context)
  return children({
    layer: <NthBadges badges={data?.badges ?? []} />,
    details: data && (
      <NthRuler
        formula={data.spec.formula}
        count={data.count}
        fromEnd={data.spec.fromEnd}
        source={data.spec.source}
      />
    ),
  })
}
