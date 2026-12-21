import { AxisFacts } from "../axis/axis-facts"
import { AxisOverlay } from "../axis/axis-overlay"

import { useAxisOverlay } from "./use-axis-overlay"
import type { OverlayProps } from "./use-overlay-data"

function Axis({
  context,
  children,
  mode,
}: OverlayProps & { mode: "flex" | "grid" }) {
  const data = useAxisOverlay(context)
  return children({
    layer: data && <AxisOverlay mode={mode} {...data} />,
    details: data && <AxisFacts mode={mode} {...data} />,
  })
}

/** Prekrytie `flex`: hlavná a priečna os nad náhľadom a čísla pod vysvetlením. */
export function FlexKind(props: OverlayProps) {
  return <Axis mode="flex" {...props} />
}

/** Prekrytie `grid`: čiary a oblasti mriežky nad náhľadom a stopy pod vysvetlením. */
export function GridKind(props: OverlayProps) {
  return <Axis mode="grid" {...props} />
}
