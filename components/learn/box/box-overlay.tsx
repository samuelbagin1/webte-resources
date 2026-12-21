import {
  layerRects,
  round,
  type BoxLayer,
  type BoxMetrics,
  type BoxRect,
  type BoxSides,
} from "@/lib/css/box-model"

import { PreviewLayer } from "../preview-layer"

/** Props vrstiev box modelu nad náhľadom. */
export type BoxOverlayProps = {
  boxes: readonly BoxMetrics[]
  /** Prvok, pri ktorom sa ukážu čísla. */
  selected: number
  /** Zapnuté vrstvy. */
  visible: readonly BoxLayer[]
}

/** Tenší pás je bez čísla (bolo by nečitateľné); číslo je v `BoxModel`. */
const MIN_BAND = 9
const CONTENT_CHIP = 52

const FILL: Record<BoxLayer, string> = {
  margin: "var(--box-margin-overlay)",
  border: "var(--box-border-overlay)",
  padding: "var(--box-padding-overlay)",
  content: "var(--box-content-overlay)",
}

/** Prstenec medzi vonkajším a vnútorným obdĺžnikom ako SVG cesta (`evenodd`). */
function ring(outer: BoxRect, inner?: BoxRect): string {
  const path = (r: BoxRect) => `M${r.x} ${r.y}h${r.w}v${r.h}h${-r.w}z`
  return inner ? `${path(outer)}${path(inner)}` : path(outer)
}

function Chip({ x, y, text }: { x: number; y: number; text: string }) {
  return (
    <span
      style={{ left: x, top: y }}
      className="absolute -translate-x-1/2 -translate-y-1/2 rounded-sm bg-white/90 px-0.5 font-mono text-[9px] leading-[11px] whitespace-nowrap text-black tabular-nums"
    >
      {text}
    </span>
  )
}

/** Čísla v strede každého dosť širokého pásu jednej vrstvy. */
function SideChips({ outer, sides }: { outer: BoxRect; sides: BoxSides }) {
  const cx = outer.x + outer.w / 2
  const cy = outer.y + outer.h / 2
  const at = {
    top: { x: cx, y: outer.y + sides.top / 2 },
    right: { x: outer.x + outer.w - sides.right / 2, y: cy },
    bottom: { x: cx, y: outer.y + outer.h - sides.bottom / 2 },
    left: { x: outer.x + sides.left / 2, y: cy },
  }
  return (["top", "right", "bottom", "left"] as const)
    .filter((side) => sides[side] >= MIN_BAND)
    .map((side) => (
      <Chip key={side} {...at[side]} text={String(round(sides[side]))} />
    ))
}

function Numbers({
  box,
  visible,
}: {
  box: BoxMetrics
  visible: readonly BoxLayer[]
}) {
  const rects = layerRects(box)
  const { content } = rects
  return (
    <>
      {(["margin", "border", "padding"] as const)
        .filter((l) => visible.includes(l))
        .map((l) => (
          <SideChips key={l} outer={rects[l]} sides={box[l]} />
        ))}
      {visible.includes("content") && (
        // Pri pravom okraji obsahu, aby číslo neprekrylo začiatok textu.
        <Chip
          x={content.x + content.w - CONTENT_CHIP / 2}
          y={content.y + content.h / 2}
          text={`${round(box.content.w)} × ${round(box.content.h)}`}
        />
      )}
    </>
  )
}

/**
 * `BoxOverlay`: margin, border, padding a obsah nad prvkami v náhľade (farby
 * ako v DevTools) a čísla v px pri vybranom prvku. Textová podoba je `BoxModel`.
 */
export function BoxOverlay({ boxes, selected, visible }: BoxOverlayProps) {
  return (
    <PreviewLayer>
      <svg className="absolute inset-0 size-full animate-in duration-150 fade-in motion-reduce:animate-none">
        {boxes.map((box, i) => {
          const rects = layerRects(box)
          const inner = {
            margin: rects.border,
            border: rects.padding,
            padding: rects.content,
            content: undefined,
          }
          return visible.map((layer) => (
            <path
              key={`${i}-${layer}`}
              data-layer={layer}
              d={ring(rects[layer], inner[layer])}
              fill={FILL[layer]}
              fillRule="evenodd"
            />
          ))
        })}
      </svg>
      {boxes[selected] && <Numbers box={boxes[selected]} visible={visible} />}
    </PreviewLayer>
  )
}
