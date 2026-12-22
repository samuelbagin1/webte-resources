import type { Gradient } from "@/lib/canvas/types"

import { INK } from "./layout"

/** Os lineárneho prechodu alebo dve kružnice radiálneho. */
export function GradientOverlay({ gradient }: { gradient: Gradient }) {
  const [a, b, c, d, e, f] = gradient.args
  const line = { fill: "none", strokeDasharray: "5 4" }
  const shape = (color: string, width: number) =>
    gradient.type === "linear" ? (
      <line x1={a} y1={b} x2={c} y2={d} stroke={color} strokeWidth={width} {...line} />
    ) : (
      <g stroke={color} strokeWidth={width} {...line}>
        <circle cx={a} cy={b} r={c} />
        <circle cx={d} cy={e} r={f} />
      </g>
    )
  return (
    <g data-gradient={gradient.type}>
      {shape("#fff", 3)}
      {shape(INK.guide, 1.25)}
    </g>
  )
}
