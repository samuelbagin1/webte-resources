import { SpecificityBoard } from "../specificity/specificity-board"

import type { OverlayProps } from "./use-overlay-data"
import { useSpecificityOverlay } from "./use-specificity-overlay"

/** Prekrytie `specificity`: tabuľa súťažiacich pravidiel pod náhľadom. */
export function SpecificityKind({ context, children }: OverlayProps) {
  const boards = useSpecificityOverlay(context)
  const note = context.tailwind && !context.gated && (
    <p className="text-sm text-muted-foreground">
      Porovnanie špecificity sa ukazuje v záložke CSS.
    </p>
  )
  return children({
    details: (
      <>
        {note}
        {boards?.map((b) => (
          <SpecificityBoard key={b.property} {...b} />
        ))}
      </>
    ),
  })
}
