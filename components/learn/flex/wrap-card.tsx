"use client"

import { useState, type ReactNode } from "react"

import {
  FIT_PX,
  ITEM_PX,
  nowrapExplain,
  WRAP_HTML,
  wrapCss,
  wrapExplain,
  wrapTailwind,
  type FlexMeasure,
  type WrapState,
} from "@/lib/css/flex-items"
import { NAMES } from "@/lib/css/flex-list"

import { DemoCard } from "../demo-card"
import { DemoCheckbox, DemoSlider } from "../demo-controls"
import { InlineText } from "../inline-text"

import { frame, item, list, Sized } from "./sized"
import { useFlexMeasure } from "./use-flex-measure"

const START_PX = 312
/** Rozmery pri `START_PX`, kým sa nič nenameralo. */
const START: Record<Mode, FlexMeasure> = {
  nowrap: {
    inner: START_PX,
    widths: [72, 72, 72, 72],
    rows: 1,
    overflow: false,
  },
  wrap: { inner: START_PX, widths: [96, 96, 96, 96], rows: 2, overflow: false },
}

const EXPLAIN = `Štyri položky po ${ITEM_PX} px a tri medzery po 8 px potrebujú ${FIT_PX} px. V užšom kontajneri ich \`nowrap\` zmenší, \`wrap\` ich presunie do ďalšieho riadku.`

type Mode = "nowrap" | "wrap"

type PaneProps = {
  mode: Mode
  width: number
  shrink: (index: number) => number
  grow: number
  explain: (measured: FlexMeasure) => string
  /** Políčko, ktoré sa týka iba tejto ukážky. */
  children: ReactNode
}

/** Jedna z dvoch ukážok: kontajner, veta o tom, čo sa stalo, a vlastné políčko. */
function Pane({ mode, width, shrink, grow, explain, children }: PaneProps) {
  const [ref, measured] = useFlexMeasure(START[mode])
  return (
    <div data-wrap={mode} className="flex min-w-0 flex-col gap-3">
      <h4 className="font-mono text-sm font-semibold">flex-wrap: {mode}</h4>
      <div
        className={`${frame} h-32 overflow-x-auto px-1`}
        tabIndex={0}
        role="group"
        aria-label={`Ukážka ${mode}`}
      >
        <div
          ref={ref}
          data-flex-list
          className={`${list} outline-2 outline-[#6b7280] outline-dashed`}
          style={{ width, flexWrap: mode }}
        >
          {NAMES.map((name, i) => (
            <div
              key={name}
              className={`${item} px-1`}
              style={{ width: ITEM_PX, flexShrink: shrink(i), flexGrow: grow }}
            >
              <Sized name={name} width={measured.widths[i]} />
            </div>
          ))}
        </div>
      </div>
      <p className="text-sm leading-6">
        <InlineText text={explain(measured)} />
      </p>
      {children}
    </div>
  )
}

type PanesProps = {
  width: number
  state: WrapState
  onChange: (state: WrapState) => void
}

function Panes({ width, state, onChange }: PanesProps) {
  const { keepLogo, fill } = state
  return (
    <div className="grid grid-cols-1 gap-6 @4xl:grid-cols-2">
      <Pane
        mode="nowrap"
        width={width}
        shrink={(i) => (keepLogo && i === 0 ? 0 : 1)}
        grow={0}
        explain={(m) => nowrapExplain(keepLogo, m)}
      >
        <DemoCheckbox
          text="Logo má"
          code="flex-shrink: 0"
          checked={keepLogo}
          onChange={(next) => onChange({ ...state, keepLogo: next })}
        />
      </Pane>
      <Pane
        mode="wrap"
        width={width}
        shrink={() => 1}
        grow={fill ? 1 : 0}
        explain={(m) => wrapExplain(fill, m)}
      >
        <DemoCheckbox
          text="Vyplniť riadok:"
          code="flex-grow: 1"
          checked={fill}
          onChange={(next) => onChange({ ...state, fill: next })}
        />
      </Pane>
    </div>
  )
}

/** Karta `flex-wrap`: tie isté položky bez zalomenia a so zalomením, šírku majú spoločnú. */
export function WrapCard() {
  const [state, setState] = useState<WrapState>({
    keepLogo: false,
    fill: false,
  })
  const [width, setWidth] = useState(START_PX)
  const label = (
    <>
      Šírka kontajnera{" "}
      <span className="text-muted-foreground">
        (všetky sa zmestia od {FIT_PX} px)
      </span>
    </>
  )
  return (
    <DemoCard
      wide
      title="flex-wrap"
      gist="Keď sa položky nezmestia, zmenšia sa alebo zalomia."
      explain={EXPLAIN}
      css={wrapCss(state)}
      html={WRAP_HTML}
      tailwind={wrapTailwind(state)}
      mark={/flex-(no)?wrap/}
    >
      <DemoSlider
        label={label}
        name="Šírka kontajnera v px"
        min={200}
        max={440}
        step={8}
        value={width}
        onChange={setWidth}
      />
      <Panes width={width} state={state} onChange={setState} />
    </DemoCard>
  )
}
