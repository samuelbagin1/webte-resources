import { formatPoint } from "@/lib/canvas/format"
import { segmentsOf } from "@/lib/canvas/path"
import type { CanvasState, Point } from "@/lib/canvas/types"

import { INK } from "./layout"

const points = (list: Point[]) => list.map((p) => p.join(",")).join(" ")

function Pen({ at, width }: { at: Point; width: number }) {
  const [x, y] = at
  const left = x > width - 100
  return (
    <g data-pen={formatPoint(at)}>
      <circle cx={x} cy={y} r={4} fill="#fff" stroke={INK.path} strokeWidth={2} />
      <path d={`M${x - 8} ${y}h5M${x + 3} ${y}h5M${x} ${y - 8}v5M${x} ${y + 3}v5`} stroke={INK.path} />
      <text
        x={left ? x - 7 : x + 7}
        y={y - 7}
        textAnchor={left ? "end" : "start"}
        fontSize={10}
        fill={INK.path}
        stroke="#fff"
        strokeWidth={3}
        paintOrder="stroke"
      >
        pero {formatPoint(at)}
      </text>
    </g>
  )
}

/** Nenakreslené úseky cesty čiarkovane, vrcholy cesty bodkami a poloha pera. */
export function PathOverlay({ state }: { state: CanvasState }) {
  const segments = segmentsOf(state)
  return (
    <g fill="none">
      {segments.map((segment, i) =>
        segment.painted ? null : (
          <g key={i} data-unpainted={segment.kind}>
            <polyline points={points(segment.points)} stroke="#fff" strokeWidth={4} />
            <polyline points={points(segment.points)} stroke={INK.path} strokeWidth={2} strokeDasharray="6 4" />
          </g>
        )
      )}
      {segments.map((segment, i) => {
        const [x, y] = segment.points[segment.points.length - 1]
        return <circle key={i} data-vertex cx={x} cy={y} r={2.5} fill={INK.path} stroke="#fff" />
      })}
      {state.pen && <Pen at={state.pen} width={state.size.width} />}
    </g>
  )
}
