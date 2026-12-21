"use client"

import type { CascadeRule } from "@/lib/css/cascade"
import { domTree, findNode, nodeLabel } from "@/lib/css/dom-tree"
import {
  competingRules,
  declarationsOf,
  inlineValue,
} from "@/lib/css/scenario-rules"
import { watchAt } from "@/lib/scenario/css"

import {
  useOverlayData,
  type OverlayContext,
  type SandboxClient,
} from "./use-overlay-data"

/** Jedna tabuľa: vlastnosť a súťažiace pravidlá v poradí kódu. */
export type SpecificityData = {
  element: string
  property: string
  rules: CascadeRule[]
}

/** Atribúty s `style` tak, ako ho nastavil krok (inak zo zdrojového HTML). */
function styleAttr(set: string | null | undefined, source = ""): string {
  if (set === undefined) return source
  return set === null ? "" : `style="${set.replaceAll('"', "'")}"`
}

async function matching(client: SandboxClient, items: string[], path: string) {
  const hits = await Promise.all(
    items.map((item) =>
      client
        .query(item)
        .then((r) => (r.paths.includes(path) ? item : null))
        .catch(() => null)
    )
  )
  return new Set(hits.filter((h): h is string => h !== null))
}

/**
 * Pre prvý prvok `watch.selector` a každú sledovanú vlastnosť zozbiera
 * pravidlá kroku, ktoré ho vyberajú (podľa prehliadača), a inline `style`.
 */
export function useSpecificityOverlay(
  context: OverlayContext
): SpecificityData[] | null {
  const { scenario, step, tailwind, css } = context
  return useOverlayData(context, async (client) => {
    const watch = watchAt(scenario, step)
    if (!watch) return []
    const [path] = (await client.query(watch.selector)).paths
    if (!path) return []
    const node = findNode(domTree(scenario.html), path)
    const element = node ? nodeLabel(node) : watch.selector
    const boards = await Promise.all(
      watch.props.map(async (property) => {
        const declared = declarationsOf(css, property)
        const items = [...new Set(declared.flatMap((d) => d.items))]
        const found = await matching(client, items, path)
        const inline = inlineValue(
          styleAttr(scenario.attrs[step]?.[path]?.style, node?.attrs),
          property
        )
        const rules = competingRules(declared, found, inline)
        return { element, property, rules }
      })
    )
    // V záložke Tailwind rozhodujú utility triedy, nie pravidlá tabule.
    return tailwind ? [] : boards.filter((b) => b.rules.length > 0)
  })
}
