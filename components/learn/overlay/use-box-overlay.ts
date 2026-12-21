"use client"

import type { BoxMetrics } from "@/lib/css/box-model"
import { targetAt, watchAt } from "@/lib/scenario/css"

import { useOverlayData, type OverlayContext } from "./use-overlay-data"

/** Najviac toľko zhôd sa kreslí; box model viacerých prvkov naraz je nečitateľný. */
const MAX_BOXES = 6

/** Dáta pre `BoxOverlay` a `BoxModel`. */
export type BoxOverlayData = { selector: string; boxes: BoxMetrics[] }

/** Zmeria prvky sledované krokom (`watch.selector`), inak cieľ kroku. */
export function useBoxOverlay(context: OverlayContext): BoxOverlayData | null {
  const { scenario, step } = context
  const selector = watchAt(scenario, step)?.selector ?? targetAt(scenario, step)
  return useOverlayData(context, async (client) => ({
    selector,
    boxes: (await client.measure(selector)).slice(0, MAX_BOXES),
  }))
}
