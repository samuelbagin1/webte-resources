"use client"

import { useState, type Ref } from "react"

import {
  GROW_HTML,
  GROW_ITEMS,
  growCss,
  growExplain,
  growTailwind,
  type FlexMeasure,
  type GrowState,
} from "@/lib/css/flex-items"

import { DemoCard } from "../demo-card"
import { DemoCheckbox, DemoSlider } from "../demo-controls"

import { frame, list, Sized } from "./sized"
import { useFlexMeasure } from "./use-flex-measure"

const START: FlexMeasure = { inner: 0, widths: [], rows: 1, overflow: false }

type DemoProps = GrowState & {
  widths: readonly number[]
  listRef: Ref<HTMLDivElement>
}

function Demo({ grow, basis0, widths, listRef }: DemoProps) {
  return (
    <div className={frame}>
      <div ref={listRef} data-flex-list className={list}>
        {GROW_ITEMS.map(({ name, width }, i) => (
          <div
            key={name}
            // Obrys namiesto okraja: šírky sa tak dajú spočítať presne.
            className="bg-[#bfdbfe] py-2 text-center outline-1 -outline-offset-1 outline-[#1d4ed8]"
            style={{ width, flexGrow: grow[i], flexBasis: basis0 ? 0 : "auto" }}
          >
            <Sized name={name} width={widths[i]} />
          </div>
        ))}
      </div>
    </div>
  )
}

/** Karta `flex-grow`: v akom pomere si položky rozdelia voľné alebo celé miesto. */
export function GrowCard() {
  const [state, setState] = useState<GrowState>({
    grow: [1, 1, 1],
    basis0: false,
  })
  const [ref, { inner, widths }] = useFlexMeasure(START)
  const setGrow = (index: number, value: number) =>
    setState({
      ...state,
      grow: state.grow.map((g, i) => (i === index ? value : g)),
    })
  return (
    <DemoCard
      wide
      title="flex-grow"
      gist="Položky si rozdelia voľné miesto."
      explain={growExplain(state, inner)}
      css={growCss(state)}
      html={GROW_HTML}
      tailwind={growTailwind(state)}
    >
      <Demo {...state} widths={widths} listRef={ref} />
      <div className="grid grid-cols-1 gap-4 @2xl:grid-cols-3">
        {GROW_ITEMS.map(({ name }, i) => (
          <DemoSlider
            key={name}
            label={
              <code className="font-mono text-xs">{`.${name.toLowerCase()} flex-grow`}</code>
            }
            name={`flex-grow položky ${name}`}
            min={0}
            max={3}
            unit=""
            value={state.grow[i]}
            onChange={(next) => setGrow(i, next)}
          />
        ))}
      </div>
      <DemoCheckbox
        text="Položky majú"
        code="flex-basis: 0"
        checked={state.basis0}
        onChange={(basis0) => setState({ ...state, basis0 })}
      />
    </DemoCard>
  )
}
