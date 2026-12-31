"use client"

import { useState, type CSSProperties } from "react"

import {
  IN_PARENT,
  POSITION_HTML,
  positionCss,
  positionHtml,
  POSITIONS,
  STEP,
  type Offset,
  type PositionValue,
  type Range,
} from "@/lib/css/position"
import { cn } from "@/lib/utils"

import { DemoCard } from "./demo-card"
import { DemoCheckbox, DemoSlider } from "./demo-controls"

const block = "bg-[#d1d5db] px-2 py-1"
/** Čiarkovaný obrys toho, od čoho sa poloha meria. */
const origin = "outline-2 -outline-offset-2 outline-dashed outline-[#0055ff]"

type DemoProps = { value: PositionValue; offset: Offset; inParent: boolean }

function Tag({ value: { id, left }, offset }: Omit<DemoProps, "inParent">) {
  const style: CSSProperties = {
    position: id,
    top: offset.top,
    left: left && offset.left,
  }
  const tag = (
    <div
      data-position-tag
      style={style}
      className="w-max bg-[#d6006c] px-2 py-1 font-semibold text-white"
    >
      Štítok
    </div>
  )
  // Obal ukazuje miesto, ktoré po posunutom štítku ostalo v toku.
  return id === "relative" ? (
    <div className={cn("w-max", origin)}>{tag}</div>
  ) : (
    tag
  )
}

/**
 * Okno ukážky. `transform` z neho robí vzťažný bod pre `fixed` a `absolute`,
 * inak by štítok ušiel do rohu celej lekcie.
 */
function Demo({ value, offset, inParent }: DemoProps) {
  const { id, scroll } = value
  const fromWindow = id !== "relative" && !inParent
  return (
    <div
      className="relative h-48 w-full max-w-72 transform-[translateZ(0)] overflow-hidden rounded-lg border bg-white text-sm text-black"
      data-position-window
    >
      <div
        className={cn("flow-root h-full", scroll && "overflow-y-auto")}
        {...(scroll && {
          tabIndex: 0,
          role: "group",
          "aria-label": `Ukážka ${id}, dá sa posúvať`,
        })}
      >
        {/* Okraj je na obsahu, nie na posune: `sticky` by sa inak zastavil už pri odsadení. */}
        <div
          className={cn(
            "m-10 bg-[#fde047] p-2",
            inParent && ["relative", origin]
          )}
        >
          <div className={block}>Prvý blok</div>
          <Tag value={value} offset={offset} />
          <div className={block}>Tretí blok</div>
          {scroll &&
            Array.from({ length: 8 }, (_, i) => (
              <div key={i} className={cn(block, "mt-2")}>
                Ďalší obsah
              </div>
            ))}
        </div>
      </div>
      {fromWindow && (
        <div
          aria-hidden
          className={cn(
            "pointer-events-none absolute inset-0 rounded-lg",
            origin
          )}
        />
      )}
    </div>
  )
}

type SideProps = {
  id: string
  axis: string
  side: keyof Offset
  range: Range
  value: number
  onChange: (value: number) => void
}

function SideSlider({ id, axis, side, range, value, onChange }: SideProps) {
  const label = (
    <>
      {axis}{" "}
      <code className="font-mono text-xs text-muted-foreground">{side}</code>
    </>
  )
  return (
    <DemoSlider
      label={label}
      name={`${id}: ${side} v px`}
      {...range}
      step={STEP}
      value={value}
      onChange={onChange}
    />
  )
}

type ControlsProps = DemoProps & {
  onMove: (offset: Offset) => void
  onParent: (inParent: boolean) => void
}

/** Posuvníky x a y, pri `absolute` aj prepínač pozície rodiča. */
function Controls({
  value: { id, top, left },
  offset,
  inParent,
  onMove,
  onParent,
}: ControlsProps) {
  return (
    <>
      {left && (
        <SideSlider
          id={id}
          axis="Posun x"
          side="left"
          range={left}
          value={offset.left}
          onChange={(next) => onMove({ ...offset, left: next })}
        />
      )}
      <SideSlider
        id={id}
        axis="Posun y"
        side="top"
        range={top}
        value={offset.top}
        onChange={(next) => onMove({ ...offset, top: next })}
      />
      {id === "absolute" && (
        <DemoCheckbox
          text="Rodič má"
          code="position: relative"
          checked={inParent}
          onChange={onParent}
        />
      )}
    </>
  )
}

function PositionCard({ value }: { value: PositionValue }) {
  const [offset, setOffset] = useState(value.start)
  const [inParent, setInParent] = useState(false)
  const state = { value, offset, inParent }

  return (
    <DemoCard
      title={value.id}
      gist={value.gist}
      explain={inParent ? IN_PARENT : value.explain}
      css={positionCss(value, offset, inParent)}
      html={POSITION_HTML}
      tailwind={positionHtml(value, offset, inParent)}
    >
      <Demo {...state} />
      <Controls {...state} onMove={setOffset} onParent={setInParent} />
    </DemoCard>
  )
}

/** Hodnoty vlastnosti `position`: každá má kartu so živou ukážkou a posuvníkmi. */
export function PositionCards() {
  return (
    <div data-slot="position-cards" className="my-4 flex flex-col gap-4">
      {POSITIONS.map((value) => (
        <PositionCard key={value.id} value={value} />
      ))}
    </div>
  )
}
