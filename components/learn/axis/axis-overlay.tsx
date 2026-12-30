import type { BoxRect } from "@/lib/css/box-model"
import {
  contentRect,
  flexFacts,
  gridFacts,
  type StyledBox,
} from "@/lib/css/layout"

import { PreviewLayer } from "../preview-layer"

/** Props prekrytia osí a mriežky (dáta z `measure`). */
export type AxisOverlayProps = {
  mode: "flex" | "grid"
  container: StyledBox
  /** Priame deti kontajnera v poradí HTML. */
  items: readonly StyledBox[]
}

// Pevné farby: náhľad je vždy biely. Obrys čísla robí biely podklad.
const MAIN = "#1d4ed8"
const CROSS = "#be185d"

function Chip({ x, y, text, color }: ChipProps) {
  return (
    <span
      style={{ left: x, top: y, background: color }}
      className="absolute -translate-x-1/2 -translate-y-1/2 rounded-sm px-1 font-mono text-[10px] leading-[13px] whitespace-nowrap text-white tabular-nums"
    >
      {text}
    </span>
  )
}

type ChipProps = { x: number; y: number; text: string; color: string }

/** Odsadenie osi od okraja: vodorovná vedie pri spodnom, zvislá pri pravom. */
const INSET = 5

function Arrow({
  box,
  horizontal,
  reverse,
  color,
  marker,
}: {
  box: BoxRect
  horizontal: boolean
  reverse: boolean
  color: string
  marker: string
}) {
  // Osi vedú pri okrajoch, aby neprekryli text položiek uprostred.
  const bottom = box.y + box.h - INSET
  const right = box.x + box.w - INSET
  const from = horizontal
    ? { x: box.x + 2, y: bottom }
    : { x: right, y: box.y + 2 }
  const to = horizontal
    ? { x: right - 2, y: bottom }
    : { x: right, y: bottom - 2 }
  const [a, b] = reverse ? [to, from] : [from, to]
  return (
    <line
      x1={a.x}
      y1={a.y}
      x2={b.x}
      y2={b.y}
      stroke={color}
      strokeWidth={1.5}
      strokeDasharray="6 4"
      markerEnd={`url(#${marker})`}
    />
  )
}

/** Popis osi pri hrote šípky, posunutý tak, aby sa popisy v rohu neprekryli. */
function labelAt(box: BoxRect, horizontal: boolean, reverse: boolean) {
  return horizontal
    ? {
        x: reverse ? box.x + 36 : box.x + box.w - 72,
        y: box.y + box.h - INSET,
      }
    : { x: box.x + box.w - 24, y: reverse ? box.y + 10 : box.y + box.h - 24 }
}

function Head({ id, color }: { id: string; color: string }) {
  return (
    <marker
      id={id}
      viewBox="0 0 8 8"
      refX="7"
      refY="4"
      markerWidth="8"
      markerHeight="8"
      orient="auto"
    >
      <path d="M0 0L8 4L0 8z" fill={color} />
    </marker>
  )
}

function Flex({ container, items }: Omit<AxisOverlayProps, "mode">) {
  const box = contentRect(container)
  const { horizontal, reverse } = flexFacts(container, items)
  const wrapReverse = container.styles?.["flex-wrap"] === "wrap-reverse"
  return (
    <>
      <svg className="absolute inset-0 size-full">
        <defs>
          <Head id="axis-main" color={MAIN} />
          <Head id="axis-cross" color={CROSS} />
        </defs>
        <rect
          x={box.x}
          y={box.y}
          width={box.w}
          height={box.h}
          fill="none"
          stroke={MAIN}
          strokeOpacity={0.5}
        />
        <Arrow
          box={box}
          horizontal={horizontal}
          reverse={reverse}
          color={MAIN}
          marker="axis-main"
        />
        <Arrow
          box={box}
          horizontal={!horizontal}
          reverse={wrapReverse}
          color={CROSS}
          marker="axis-cross"
        />
      </svg>
      {items.map((item, i) => (
        <Chip
          key={i}
          x={item.rect.x + 3}
          y={item.rect.y}
          text={String(i + 1)}
          color="#21201c"
        />
      ))}
      <Chip {...labelAt(box, horizontal, reverse)} text="hlavná" color={MAIN} />
      <Chip
        {...labelAt(box, !horizontal, wrapReverse)}
        text="priečna"
        color={CROSS}
      />
    </>
  )
}

/** Rozmer položky v jej pravom dolnom rohu; do úzkej položky sa nezmestí. */
function Size({ rect }: { rect: BoxRect }) {
  if (rect.w < 64) return null
  return (
    <span
      data-cell-size
      style={{ left: rect.x + rect.w - 5, top: rect.y + rect.h - 3 }}
      className="absolute -translate-x-full -translate-y-full font-mono text-[11px] leading-[13px] font-semibold whitespace-nowrap text-black tabular-nums"
    >
      {Math.round(rect.w)} × {Math.round(rect.h)}
    </span>
  )
}

function Grid({ container, items }: Omit<AxisOverlayProps, "mode">) {
  const box = contentRect(container)
  const { columnLines, rowLines, areas } = gridFacts(container)
  const line = (props: Record<string, number>, key: string) => (
    <line
      key={key}
      stroke={MAIN}
      strokeWidth={1}
      strokeDasharray="4 3"
      {...props}
    />
  )
  return (
    <>
      <svg className="absolute inset-0 size-full">
        {areas.map((a, i) => (
          <rect
            key={a.name}
            data-area={a.name}
            x={a.rect.x}
            y={a.rect.y}
            width={a.rect.w}
            height={a.rect.h}
            fill={`hsl(${(i * 77 + 200) % 360} 80% 50% / 0.16)`}
          />
        ))}
        {columnLines.map((x, i) =>
          line({ x1: x, x2: x, y1: box.y, y2: box.y + box.h }, `c${i}`)
        )}
        {rowLines.map((y, i) =>
          line({ y1: y, y2: y, x1: box.x, x2: box.x + box.w }, `r${i}`)
        )}
      </svg>
      {columnLines.map((x, i) => (
        <Chip key={i} x={x} y={box.y} text={String(i + 1)} color={MAIN} />
      ))}
      {rowLines.map((y, i) => (
        <Chip key={i} x={box.x} y={y} text={String(i + 1)} color={CROSS} />
      ))}
      {areas.map((a) => (
        <Chip
          key={a.name}
          x={a.rect.x + a.rect.w / 2}
          y={a.rect.y + a.rect.h / 2}
          text={a.name}
          color="#21201c"
        />
      ))}
      {items.map((item, i) => (
        <Size key={i} rect={item.rect} />
      ))}
    </>
  )
}

/**
 * `AxisOverlay`: nad náhľadom ukáže hlavnú a priečnu os flexboxu s poradím
 * položiek, resp. čiary, čísla a oblasti gridu a rozmer každej položky v px.
 * Textová podoba je `AxisFacts`.
 */
export function AxisOverlay({ mode, container, items }: AxisOverlayProps) {
  if (container.styles?.display?.replace("inline-", "") !== mode) return null
  return (
    <PreviewLayer>
      <div data-axis={mode} className="absolute inset-0">
        {mode === "flex" ? (
          <Flex container={container} items={items} />
        ) : (
          <Grid container={container} items={items} />
        )}
      </div>
    </PreviewLayer>
  )
}
