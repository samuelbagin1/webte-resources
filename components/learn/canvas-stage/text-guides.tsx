import type { Anchor, CanvasSize } from "@/lib/canvas/types"

import { INK } from "./layout"

/**
 * Vodiace čiary posledného textu: zvislá v bode `x` (voči nej sa zarovná
 * `textAlign`), vodorovná v bode `y` (voči nej `textBaseline`).
 */
export function TextGuides({ anchor, size }: { anchor: Anchor; size: CanvasSize }) {
  const { x, y, align, baseline } = anchor
  // Popisky sú mimo textu: ten je nad bodom, pri `top` pod ním.
  const below = baseline === "top"
  const halo = { stroke: "#fff", strokeWidth: 3, paintOrder: "stroke" }
  return (
    <g data-guides transform={`matrix(${anchor.matrix.join(" ")})`} fontSize={10} fill={INK.guide}>
      <path
        d={`M${x} ${y - 30}v46M0 ${y}H${size.width}`}
        stroke={INK.guide}
        strokeWidth={0.75}
        strokeDasharray="4 3"
      />
      <circle cx={x} cy={y} r={2.5} />
      <text x={x + 4} y={below ? y - 6 : y - 24} {...halo}>
        textAlign: {align}
      </text>
      <text x={size.width - 2} y={below ? y - 3 : y + 11} textAnchor="end" {...halo}>
        textBaseline: {baseline}
      </text>
    </g>
  )
}
