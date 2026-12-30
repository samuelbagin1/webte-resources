"use client"

import { useState } from "react"

import {
  autoFitExplain,
  FIT_CARDS,
  FIT_HTML,
  fitCss,
  fitTailwind,
  fixedExplain,
} from "@/lib/css/grid-cards"

import { DemoCard } from "../demo-card"
import { DemoSlider } from "../demo-controls"
import { frame, item, Sized } from "../flex/sized"
import { useFlexMeasure } from "../flex/use-flex-measure"
import { InlineText } from "../inline-text"

const START_PX = 312
const START_MIN = 150

const EXPLAIN =
  "`1fr` je jeden diel voľného miesta. `repeat(3, 1fr)` je skratka za `1fr 1fr 1fr`, teda tri rovnako široké stĺpce.\n\nPri `repeat(3, 1fr)` určuješ počet stĺpcov, pri `auto-fit` iba najmenšiu šírku karty v `minmax()` a počet si dopočíta prehliadač. Preto sa zoznam kariet prispôsobí aj bez `@media`."

type PaneProps = {
  name: "pevne" | "pruzne"
  title: string
  columns: string
  width: number
  /** Šírka karty pri prvom vykreslení, kým sa nič nenameralo. */
  start: number
  explain: (card?: number) => string
}

/** Jedna z dvoch mriežok s nameranou šírkou kariet. */
function Pane({ name, title, columns, width, start, explain }: PaneProps) {
  const [ref, { widths }] = useFlexMeasure({
    inner: START_PX,
    widths: Array.from({ length: FIT_CARDS }, () => start),
    rows: 2,
    overflow: false,
  })
  return (
    <div data-fit={name} className="flex min-w-0 flex-col gap-3">
      <h4 className="font-mono text-sm font-semibold wrap-anywhere">{title}</h4>
      <div
        className={`${frame} h-60 overflow-x-auto px-1`}
        tabIndex={0}
        role="group"
        aria-label={`Ukážka ${title}`}
      >
        <div
          ref={ref}
          className="grid gap-2 bg-[#e5e7eb] outline-2 outline-[#6b7280] outline-dashed"
          style={{ width, gridTemplateColumns: columns }}
        >
          {widths.map((card, i) => (
            <div key={i} className={`${item} px-1`}>
              <Sized name={`Karta ${i + 1}`} width={card} />
            </div>
          ))}
        </div>
      </div>
      <p className="text-sm leading-6">
        <InlineText text={explain(widths[0])} />
      </p>
    </div>
  )
}

/** Karta `auto-fit`: pevný počet stĺpcov a počet podľa šírky, kontajner majú rovnako široký. */
export function AutoFitCard() {
  const [width, setWidth] = useState(START_PX)
  const [min, setMin] = useState(START_MIN)
  const auto = `repeat(auto-fit, minmax(${min}px, 1fr))`
  return (
    <DemoCard
      wide
      title="auto-fit"
      gist="Počet stĺpcov určí šírka kontajnera."
      explain={EXPLAIN}
      css={fitCss(min)}
      html={FIT_HTML}
      tailwind={fitTailwind(min)}
      mark={/grid-(template-columns|cols)|repeat/}
    >
      <div className="grid grid-cols-1 gap-4 @4xl:grid-cols-2 @4xl:gap-6">
        <DemoSlider
          label="Šírka kontajnera"
          name="Šírka mriežky v px"
          min={240}
          max={520}
          step={8}
          value={width}
          onChange={setWidth}
        />
        <DemoSlider
          label="Najmenšia šírka karty"
          name="Najmenšia šírka karty v px"
          min={100}
          max={200}
          step={10}
          value={min}
          onChange={setMin}
        />
      </div>
      <div className="grid grid-cols-1 gap-6 @4xl:grid-cols-2">
        <Pane
          name="pevne"
          title="repeat(3, 1fr)"
          columns="repeat(3, 1fr)"
          width={width}
          start={99}
          explain={fixedExplain}
        />
        <Pane
          name="pruzne"
          title={auto}
          columns={auto}
          width={width}
          start={152}
          explain={(card) => autoFitExplain(width, min, card)}
        />
      </div>
    </DemoCard>
  )
}
