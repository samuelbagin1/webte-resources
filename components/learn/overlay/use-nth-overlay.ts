"use client"

import { parseNthSelector, type NthSelector } from "@/lib/nth"
import { buildBadges, type NthBadge } from "@/lib/nth-badges"
import { targetAt } from "@/lib/scenario/css"

import { useOverlayData, type OverlayContext } from "./use-overlay-data"

/** Dáta pre `NthBadges` a `NthRuler`. */
export type NthOverlayData = {
  spec: NthSelector
  badges: NthBadge[]
  count: number
}

/**
 * Opýta v iframe kandidátov a zhody (`query`) a ich obdĺžniky (`measure`) a
 * poskladá z nich odznaky poradia. Krok bez `nth` pseudotriedy nedá nič.
 */
export function useNthOverlay(context: OverlayContext): NthOverlayData | null {
  const selector = targetAt(context.scenario, context.step)
  const spec = parseNthSelector(selector)
  const data = useOverlayData(context, async (client) => {
    if (!spec) return null
    const [all, hit, boxes] = await Promise.all([
      client.query(spec.candidates),
      client.query(spec.matched),
      client.measure(spec.candidates),
    ])
    const built = buildBadges(
      spec,
      all.paths,
      new Set(hit.paths),
      boxes.map((b) => b.rect)
    )
    return { spec, ...built }
  })
  return spec ? data : null
}
