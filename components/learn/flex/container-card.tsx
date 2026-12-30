"use client"

import { useState } from "react"

import {
  ALIGN,
  CONTAINER_HTML,
  containerCss,
  containerExplain,
  containerTailwind,
  DIRECTIONS,
  JUSTIFY,
  type ContainerState,
} from "@/lib/css/flex-container"
import { NAMES } from "@/lib/css/flex-list"
import { cn } from "@/lib/utils"

import { DemoCard } from "../demo-card"
import { Choice, DemoSlider } from "../demo-controls"

/** Šípka osi: zvislá je tá istá šípka s písmom zhora nadol. */
function Axis({ main, vertical }: { main: boolean; vertical: boolean }) {
  return (
    <div
      data-axis={main ? "main" : "cross"}
      data-vertical={vertical || undefined}
      className={cn(
        "flex items-center font-mono text-xs",
        main ? "text-[#1d4ed8]" : "text-[#be185d]",
        vertical && "[writing-mode:vertical-rl]"
      )}
    >
      <span className="pe-1.5">{main ? "hlavná os" : "priečna os"}</span>
      <span className="flex-1 bg-current [block-size:2px]" />
      <span
        className={cn(
          "size-2.5 bg-current",
          vertical
            ? "[clip-path:polygon(0_0,100%_0,50%_100%)]"
            : "[clip-path:polygon(0_0,100%_50%,0_100%)]"
        )}
      />
    </div>
  )
}

function Demo({ direction, justify, align, gap }: ContainerState) {
  const row = direction === "row"
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_1rem] gap-1.5 rounded-lg border bg-white p-2 text-sm text-black">
      <div
        data-flex-list
        className="flex h-60 bg-[#e5e7eb]"
        style={{
          flexDirection: direction,
          justifyContent: justify,
          alignItems: align,
          gap,
        }}
      >
        {NAMES.map((name) => (
          <div
            key={name}
            className="border border-[#1d4ed8] bg-[#bfdbfe] px-1.5 py-1 sm:px-3"
          >
            {name}
          </div>
        ))}
      </div>
      <Axis main={!row} vertical />
      <Axis main={row} vertical={false} />
    </div>
  )
}

/** Vlastnosti flex kontajnera: smer, zarovnanie po oboch osiach a medzera. */
export function FlexContainer() {
  const [state, setState] = useState<ContainerState>({
    direction: "row",
    justify: "flex-start",
    align: "stretch",
    gap: 8,
  })
  const set = (next: Partial<ContainerState>) => setState({ ...state, ...next })
  return (
    <div data-slot="flex-container" className="my-4">
      <DemoCard
        wide
        title="display: flex"
        gist="Priame deti sa zoradia po hlavnej osi."
        explain={containerExplain(state)}
        css={containerCss(state)}
        html={CONTAINER_HTML}
        tailwind={containerTailwind(state)}
      >
        <Demo {...state} />
        <div className="grid grid-cols-1 gap-4 @2xl:grid-cols-2">
          <Choice
            label="flex-direction"
            options={DIRECTIONS}
            value={state.direction}
            onChange={(direction) => set({ direction })}
          />
          <DemoSlider
            label={
              <code className="font-mono text-xs text-muted-foreground">
                gap
              </code>
            }
            name="gap v px"
            min={0}
            max={32}
            step={4}
            value={state.gap}
            onChange={(gap) => set({ gap })}
          />
          <Choice
            label="justify-content"
            options={JUSTIFY}
            value={state.justify}
            onChange={(justify) => set({ justify })}
          />
          <Choice
            label="align-items"
            options={ALIGN}
            value={state.align}
            onChange={(align) => set({ align })}
          />
        </div>
      </DemoCard>
    </div>
  )
}
