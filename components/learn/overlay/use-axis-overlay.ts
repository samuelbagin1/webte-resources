"use client"

import { LAYOUT_PROPS, type StyledBox } from "@/lib/css/layout"
import { domTree, findNode, nodeLabel } from "@/lib/css/dom-tree"
import { watchAt } from "@/lib/scenario/css"

import { useOverlayData, type OverlayContext } from "./use-overlay-data"

/** Dáta pre `AxisOverlay` a `AxisFacts`. */
export type AxisOverlayData = {
  selector: string
  container: StyledBox
  items: StyledBox[]
  labels: string[]
}

/** Zmeria kontajner (`container`, inak `watch.selector`) a jeho priame deti. */
export function useAxisOverlay(
  context: OverlayContext
): AxisOverlayData | null {
  const { scenario, step } = context
  const selector =
    scenario.container ?? watchAt(scenario, step)?.selector ?? "body"
  return useOverlayData(context, async (client) => {
    const [path] = (await client.query(selector)).paths
    if (!path) return null
    const children = `${path} > *`
    const [[container], boxes, found] = await Promise.all([
      client.measure(path, LAYOUT_PROPS),
      client.measure(children, LAYOUT_PROPS),
      client.query(children),
    ])
    const tree = domTree(scenario.html)
    // `position: absolute` nie je položkou flexu ani gridu.
    const inFlow = boxes.flatMap((box, i) => {
      if (/absolute|fixed/.test(box.styles?.position ?? "")) return []
      const node = findNode(tree, found.paths[i])
      const label = node ? nodeLabel(node) : `prvok ${i + 1}`
      return [{ box, label: node?.text ? `${label} „${node.text}“` : label }]
    })
    return {
      selector,
      container,
      items: inFlow.map((x) => x.box),
      labels: inFlow.map((x) => x.label),
    }
  })
}
