/** Vecný riadok o uzle grafu a pohyb po strome klávesnicou. */

import type { OverviewKind, OverviewNode } from "@/lib/scenario/dom-overview"

/** Názov druhu uzla v rozhraní. */
export const KIND_NAMES: Record<OverviewKind, string> = {
  object: "objekt prehliadača",
  document: "dokument",
  element: "prvok",
  text: "text",
  comment: "komentár",
}

const NODE_TYPES: Partial<Record<OverviewKind, number>> = { document: 9, element: 1, text: 3, comment: 8 }

/** Typ uzla, `nodeName`, rodič a počet detí; objekt prehliadača uzlom DOM nie je. */
export function nodeFacts(node: OverviewNode, nodes: readonly OverviewNode[]): string {
  if (node.id === "window") return "`window` · objekt prehliadača, nie je uzol DOM · `history`, `location`, `document` a `navigator` sú jeho vlastnosti"
  if (node.kind === "object") return `\`window.${node.label}\` · objekt prehliadača, nie je uzol DOM · vlastnosť objektu \`window\``
  const parent = node.id === "document"
    ? "`parentNode` je `null`"
    : `rodič \`${nodes.find((n) => n.id === node.parent)!.label}\``
  return [
    `\`${node.label}\``,
    `${KIND_NAMES[node.kind]} (\`nodeType\` ${NODE_TYPES[node.kind]})`,
    `\`nodeName\` \`${node.nodeName}\``,
    parent,
    `detí v grafe: ${node.children.length}`,
  ].join(" · ")
}

/** Uzol, na ktorý presunie kláves: rodič, prvé dieťa alebo súrodenec; inak `null`. */
export function neighbor(nodes: readonly OverviewNode[], id: string, key: string): string | null {
  const node = nodes.find((n) => n.id === id)!
  if (key === "Home") return nodes[0].id
  if (key === "ArrowUp") return node.parent
  if (key === "ArrowDown") return node.children[0] ?? null
  const step = key === "ArrowLeft" ? -1 : key === "ArrowRight" ? 1 : 0
  if (!step || !node.parent) return null
  const siblings = nodes.find((n) => n.id === node.parent)!.children
  return siblings[siblings.indexOf(id) + step] ?? null
}
