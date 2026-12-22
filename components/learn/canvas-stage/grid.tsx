import type { CanvasSize } from "@/lib/canvas/types"

import { INK } from "./layout"

const STEP = 50
const marks = (max: number) => Array.from({ length: max / STEP + 1 }, (_, i) => i * STEP)

/** Props mriežky súradníc. */
export type GridProps = {
  size: CanvasSize
  /** Posunutá sústava po `translate`, `rotate`, `scale`: čiarkované osi `x′`, `y′`. */
  moved?: boolean
}

/** Mriežka po 50 px, počiatok `0,0` a šípky osí; `y` smeruje dole. */
export function Grid({ size, moved }: GridProps) {
  const { width, height } = size
  const color = moved ? INK.path : INK.axis
  const name = moved ? "′" : ""
  return (
    <g data-grid={moved ? "moved" : "base"} fontSize={moved ? 9 : 11} fill={color}>
      <g stroke={moved ? INK.path : INK.grid} strokeWidth={0.5} opacity={moved ? 0.35 : 0.8}>
        {marks(width).map((x) => (
          <line key={`x${x}`} x1={x} y1={0} x2={x} y2={height} />
        ))}
        {marks(height).map((y) => (
          <line key={`y${y}`} x1={0} y1={y} x2={width} y2={y} />
        ))}
      </g>
      <path
        d={`M0 0H${width + 6}M${width} -3L${width + 6} 0L${width} 3M0 0V${height + 6}M-3 ${height}L0 ${height + 6}L3 ${height}`}
        fill="none"
        stroke={color}
        strokeWidth={1}
      />
      {marks(width).slice(1, -1).map((x) => (
        <text key={x} x={x} y={-5} textAnchor="middle">
          {x}
        </text>
      ))}
      {marks(height).slice(1, -1).map((y) => (
        <text key={y} x={-5} y={y + 4} textAnchor="end">
          {y}
        </text>
      ))}
      {/* Posunutý počiatok býva pod nakresleným textom, preto je jeho popisok pod osou. */}
      <text x={-5} y={moved ? 10 : -6} textAnchor="end">
        {moved ? "0′" : "0,0"}
      </text>
      <text x={width - 4} y={-5} textAnchor="end">{`x${name} →`}</text>
      <text x={-5} y={height - 4} textAnchor="end">{`y${name} ↓`}</text>
    </g>
  )
}
