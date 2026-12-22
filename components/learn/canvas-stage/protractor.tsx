import { formatAngle } from "@/lib/canvas/format"
import { arcSweep } from "@/lib/canvas/geometry"
import type { Arc } from "@/lib/canvas/types"

import { INK } from "./layout"

const QUARTERS = [0, 0.5, 1, 1.5]

const polar = ({ x, y }: Arc, radius: number, angle: number) =>
  [x + radius * Math.cos(angle), y + radius * Math.sin(angle)] as const

/** Text zarovnaný od stredu von. */
const anchorFor = (angle: number) => {
  const cos = Math.cos(angle)
  return cos > 0.3 ? "start" : cos < -0.3 ? "end" : "middle"
}

function Label({ arc, angle, radius, text }: { arc: Arc; angle: number; radius: number; text: string }) {
  const [x, y] = polar(arc, radius, angle)
  return (
    <text x={x} y={y + 3} textAnchor={anchorFor(angle)} stroke="#fff" strokeWidth={3} paintOrder="stroke">
      {text}
    </text>
  )
}

/** Šípka v polovici oblúka v smere kreslenia. */
function Direction({ arc }: { arc: Arc }) {
  const sweep = arcSweep(arc.start, arc.end, arc.anticlockwise)
  const angle = arc.start + sweep / 2
  const [x, y] = polar(arc, arc.radius, angle)
  const heading = ((angle + (sweep < 0 ? -1 : 1) * (Math.PI / 2)) * 180) / Math.PI
  return <path d="M-5 -4L4 0L-5 4Z" transform={`translate(${x} ${y}) rotate(${heading})`} fill={INK.guide} />
}

/**
 * Uhlomer oblúka: kružnica, uhly po π/2, začiatok, koniec a smer. Uhly sa merajú
 * od osi x a rastú v smere hodinových ručičiek, lebo os y smeruje dole.
 */
export function Protractor({ arc }: { arc: Arc }) {
  const { x, y, radius, start, end } = arc
  const far = radius + 8
  const same = (a: number, b: number) => Math.abs(Math.sin((a - b) / 2)) < 1e-9
  return (
    <g data-protractor transform={`matrix(${arc.matrix.join(" ")})`} fontSize={10} fill={INK.guide}>
      <circle cx={x} cy={y} r={radius} fill="none" stroke={INK.guide} strokeWidth={0.75} strokeDasharray="2 3" />
      {QUARTERS.map((part) => part * Math.PI)
        .filter((angle) => !same(angle, start) && !same(angle, end))
        .map((angle) => (
          <Label key={angle} arc={arc} angle={angle} radius={far} text={formatAngle(angle)} />
        ))}
      {[start, end].map((angle, i) => {
        const [px, py] = polar(arc, radius, angle)
        return <line key={i} x1={x} y1={y} x2={px} y2={py} stroke={INK.guide} strokeWidth={0.75} />
      })}
      <Label arc={arc} angle={start} radius={far} text={`začiatok ${formatAngle(start)}`} />
      <Label arc={arc} angle={same(start, end) ? end + 0.5 : end} radius={far} text={`koniec ${formatAngle(end)}`} />
      <Direction arc={arc} />
    </g>
  )
}
