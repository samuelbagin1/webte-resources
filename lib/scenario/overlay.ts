/** Druhy prekrytia scény (pole `overlay` scenára). Bez Reactu, aby ich poznal builder aj kontrola obsahu. */

/** Povolené hodnoty `overlay`. */
export const OVERLAY_KINDS = ["nth", "box", "selector", "specificity", "flex", "grid"] as const

/** Druh prekrytia nad náhľadom a pod ním. */
export type OverlayKind = (typeof OVERLAY_KINDS)[number]
