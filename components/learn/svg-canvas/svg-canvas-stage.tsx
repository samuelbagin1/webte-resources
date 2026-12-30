import type { CompareSide } from "@/lib/scenario/compare"

import { Surface } from "./surface"

/** Props dvoch plôch. */
export type SvgCanvasStageProps = {
  /** Značka `<svg>` a kód, ktorý sa nad ňou vykoná. */
  svg: CompareSide
  /** Značka `<canvas>` a kód, ktorý sa nad ňou vykoná. */
  canvas: CompareSide
}

/**
 * Ten istý kruh v SVG a na canvase vedľa seba. Plochy sa skutočne vytvoria a
 * zobrazený kód sa nad nimi vykoná; pod každou je, čo z nej vidí DOM.
 */
export function SvgCanvasStage({ svg, canvas }: SvgCanvasStageProps) {
  return (
    <div data-slot="svg-canvas" className="@container min-w-0">
      <div className="grid min-w-0 gap-3 @lg:grid-cols-2">
        <Surface label="SVG" side={svg} />
        <Surface label="Canvas" side={canvas} />
      </div>
    </div>
  )
}
