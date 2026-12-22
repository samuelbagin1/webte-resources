/**
 * Rozloženie prehľadového grafu zhora nadol: listy dostanú vlastný stĺpec podľa
 * šírky popisu, rodič je v strede medzi prvým a posledným dieťaťom. Objekty
 * prehliadača stoja vedľa `document` a `window` je nad ním.
 */

import type { OverviewNode } from "@/lib/scenario/dom-overview"

/** Výška uzla a rozostup riadkov v px. */
export const NODE_HEIGHT = 28
export const ROW = 50

/** Poloha stredu (`x`) a horného okraja (`y`) uzla v px. */
export interface Placed {
  x: number
  y: number
}

/** Výsledok rozloženia; `region` ohraničuje strom dokumentu. */
export interface OverviewLayout {
  width: number
  height: number
  positions: Map<string, Placed>
  region: { x: number; y: number; width: number; height: number }
}

const CHAR = 7.2
const PADDING = 14
const GAP = 8
const OBJECT_GAP = 14
const EDGE = 8

/** Odhad šírky uzla v px pre písmo `text-xs` s rovnakou šírkou znakov. */
export const nodeWidth = (node: OverviewNode) => node.label.length * CHAR + PADDING

type Tree = Map<string, OverviewNode>

function subtreeWidth(node: OverviewNode, tree: Tree): number {
  const children = node.children.map((id) => subtreeWidth(tree.get(id)!, tree))
  const row = children.reduce((sum, w) => sum + w, 0) + GAP * Math.max(0, children.length - 1)
  return Math.max(nodeWidth(node), row)
}

function place(node: OverviewNode, left: number, depth: number, tree: Tree, out: Map<string, Placed>) {
  const own = subtreeWidth(node, tree)
  const children = node.children.map((id) => tree.get(id)!)
  const row = children.reduce((sum, c) => sum + subtreeWidth(c, tree), 0) + GAP * Math.max(0, children.length - 1)
  let next = left + (own - row) / 2
  for (const child of children) {
    place(child, next, depth + 1, tree, out)
    next += subtreeWidth(child, tree) + GAP
  }
  const x = children.length ? (out.get(children[0].id)!.x + out.get(children.at(-1)!.id)!.x) / 2 : left + own / 2
  out.set(node.id, { x, y: depth * ROW })
}

/** Umiestni `history`, `location` vľavo od `document` a `navigator` vpravo. */
function placeObjects(tree: Tree, out: Map<string, Placed>) {
  const document = tree.get("document")!
  const { x, y } = out.get("document")!
  const siblings = tree.get("window")!.children
  const at = siblings.indexOf("document")
  for (const [side, ids] of [[-1, siblings.slice(0, at).reverse()], [1, siblings.slice(at + 1)]] as const) {
    let edge = x + (side * nodeWidth(document)) / 2
    for (const id of ids) {
      const width = nodeWidth(tree.get(id)!)
      out.set(id, { x: edge + side * (OBJECT_GAP + width / 2), y })
      edge += side * (OBJECT_GAP + width)
    }
  }
  out.set("window", { x, y: 0 })
}

/** Spočíta polohy všetkých uzlov a rozmer grafu. */
export function layoutOverview(nodes: readonly OverviewNode[]): OverviewLayout {
  const tree: Tree = new Map(nodes.map((n) => [n.id, n]))
  const positions = new Map<string, Placed>()
  const document = tree.get("document")!
  place(document, 0, 1, tree, positions)
  const documentWidth = subtreeWidth(document, tree)
  placeObjects(tree, positions)
  const lefts = nodes.map((n) => positions.get(n.id)!.x - nodeWidth(n) / 2)
  const shift = EDGE - Math.min(0, ...lefts)
  for (const at of positions.values()) at.x += shift
  const width = Math.max(shift + documentWidth, ...nodes.map((n) => positions.get(n.id)!.x + nodeWidth(n) / 2)) + EDGE
  const height = Math.max(...[...positions.values()].map((p) => p.y)) + NODE_HEIGHT + EDGE
  const top = ROW + NODE_HEIGHT + 5
  return {
    width,
    height,
    positions,
    region: { x: shift - EDGE, y: top, width: documentWidth + 2 * EDGE, height: height - top },
  }
}
