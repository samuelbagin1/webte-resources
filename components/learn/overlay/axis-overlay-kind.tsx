import { gridFacts } from "@/lib/css/layout"

import { AxisFacts } from "../axis/axis-facts"
import { AxisOverlay } from "../axis/axis-overlay"

import { useAxisOverlay, type AxisOverlayData } from "./use-axis-overlay"
import type { OverlayProps } from "./use-overlay-data"

/** Prekrytie `flex`: hlavná a priečna os nad náhľadom a čísla pod vysvetlením. */
export function FlexKind({ context, children }: OverlayProps) {
  const data = useAxisOverlay(context)
  return children({
    layer: data && <AxisOverlay mode="flex" {...data} />,
    details: data && <AxisFacts mode="flex" {...data} />,
  })
}

/** Stopy mriežky pre čítače; vrstva nad náhľadom je pred nimi skrytá. */
function GridText({ container }: Pick<AxisOverlayData, "container">) {
  const { columns, rows } = gridFacts(container)
  return (
    <p className="sr-only">
      Stĺpce {columns.join(", ")} px, riadky {rows.join(", ")} px.
    </p>
  )
}

/** Prekrytie `grid`: čiary, oblasti a rozmery položiek priamo v náhľade. */
export function GridKind({ context, children }: OverlayProps) {
  const data = useAxisOverlay(context)
  return children({
    layer: data && (
      <>
        <AxisOverlay mode="grid" {...data} />
        <GridText container={data.container} />
      </>
    ),
  })
}
