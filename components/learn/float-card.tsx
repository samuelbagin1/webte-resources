"use client"

import { useState } from "react"

import {
  FLOAT_HTML,
  floatCss,
  floatExplain,
  floatHtml,
  FLOATS,
  type FloatState,
} from "@/lib/css/float"

import { DemoCard } from "./demo-card"
import { Choice, DemoCheckbox } from "./demo-controls"

function Demo({ side, clear }: FloatState) {
  return (
    <div className="flow-root h-48 w-full overflow-hidden rounded-lg border bg-white p-1 text-sm leading-5 text-black">
      <div
        data-float-image
        style={{ float: side }}
        className="m-2 flex h-20 w-24 items-center justify-center bg-[#d6006c] font-semibold text-white"
      >
        Obrázok
      </div>
      <p data-float-first>Prvý odsek patrí k obrázku.</p>
      <p
        data-float-second
        className="bg-[#fde047]"
        style={{ clear: clear ? "both" : "none" }}
      >
        Druhý odsek je dlhší. Ide vedľa obrázka, a keď obrázok skončí, pokračuje
        pod ním na celú šírku.
      </p>
    </div>
  )
}

/** Vlastnosť `float`: text obteká obrázok a `clear` obtekanie ukončí. */
export function FloatCard() {
  const [state, setState] = useState<FloatState>({ side: "left", clear: false })
  return (
    <div data-slot="float-card" className="my-4">
      <DemoCard
        title="float"
        gist="Obrázok ide na kraj a text ho obteká."
        explain={floatExplain(state)}
        css={floatCss(state)}
        html={FLOAT_HTML}
        tailwind={floatHtml(state)}
      >
        <Demo {...state} />
        <Choice
          label="float"
          options={FLOATS}
          value={state.side}
          onChange={(side) => setState({ ...state, side })}
        />
        <DemoCheckbox
          text="Druhý odsek má"
          code="clear: both"
          checked={state.clear}
          onChange={(clear) => setState({ ...state, clear })}
        />
      </DemoCard>
    </div>
  )
}
