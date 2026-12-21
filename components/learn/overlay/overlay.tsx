import type { OverlayKind } from "@/lib/scenario/overlay"

import { FlexKind, GridKind } from "./axis-overlay-kind"
import { BoxKind } from "./box-overlay-kind"
import { NthOverlay } from "./nth-overlay"
import { SelectorKind } from "./selector-overlay-kind"
import { SpecificityKind } from "./specificity-overlay-kind"
import type { OverlayProps } from "./use-overlay-data"

/** Jeden modul na druh; nový druh = hodnota v `OVERLAY_KINDS` a riadok tu. */
const KINDS: Record<OverlayKind, (props: OverlayProps) => React.ReactNode> = {
  nth: NthOverlay,
  box: BoxKind,
  selector: SelectorKind,
  specificity: SpecificityKind,
  flex: FlexKind,
  grid: GridKind,
}

/** Vyberie prekrytie podľa `scenario.overlay`; bez neho nekreslí nič. */
export function Overlay({ context, children }: OverlayProps) {
  const Kind = context.scenario.overlay && KINDS[context.scenario.overlay]
  return Kind ? <Kind context={context}>{children}</Kind> : children({})
}
