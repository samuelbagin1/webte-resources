"use client"

import {
  explainMatch,
  selectorParts,
  selectorPrefixes,
  splitSelectorList,
  type MatchedPart,
} from "@/lib/css/selector"
import { targetAt } from "@/lib/scenario/css"

import {
  useOverlayData,
  type OverlayContext,
  type SandboxClient,
} from "./use-overlay-data"

/** Jeden vybraný prvok: cesta, obdĺžnik v náhľade a ktoré časti selektora ho vybrali. */
export type SelectorMatch = {
  path: string
  rect: { x: number; y: number; w: number; h: number }
  /** Pre každú položku zoznamu, ktorá prvok vyberá, jeden reťazec častí. */
  why: MatchedPart[][]
}

/** Dáta pre `SelectorLens` a `SelectorMarks`. */
export type SelectorOverlayData = {
  selector: string
  matches: SelectorMatch[]
}

/** Prvky mimo `body` (`head`, `style` pri `*`) sa neukazujú. */
const inBody = (path: string) => path === "body" || path.startsWith("body > ")

async function itemExplainer(client: SandboxClient, item: string) {
  const parts = selectorParts(item)
  const prefixes = await Promise.all(
    selectorPrefixes(parts).map((p) => client.query(p))
  )
  const paths = prefixes.map((p) => p.paths)
  return (path: string) => explainMatch(parts, paths, path)
}

/** Zistí zhody selektora kroku, ich polohy a dôvod každej zhody. */
export function useSelectorOverlay(
  context: OverlayContext
): SelectorOverlayData | null {
  const selector = targetAt(context.scenario, context.step)
  return useOverlayData(context, async (client) => {
    const [found, boxes, explainers] = await Promise.all([
      client.query(selector),
      client.measure(selector),
      Promise.all(
        splitSelectorList(selector).map((i) => itemExplainer(client, i))
      ),
    ])
    const matches = found.paths.flatMap((path, i) => {
      if (!inBody(path) || !boxes[i]) return []
      const why = explainers.flatMap((explain) => {
        const chain = explain(path)
        return chain ? [chain] : []
      })
      return [{ path, rect: boxes[i].rect, why }]
    })
    return { selector, matches }
  })
}
