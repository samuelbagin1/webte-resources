/**
 * Dáta prehľadového grafu DOM. Uzly sa odvodia priamo zo zobrazeného zdroja,
 * takže graf a kód sa nemôžu rozísť. Zdroj má jeden prvok, text alebo komentár
 * na začiatku riadka a každý prvok má koncovú značku.
 */

import { ScenarioError } from "./errors"

/** Druh uzla grafu; `object` je objekt prehliadača mimo dokumentu. */
export type OverviewKind = "object" | "document" | "element" | "text" | "comment"

/** Uzol grafu. Riadky zdroja sú od 1; objekty prehliadača ich nemajú. */
export interface OverviewNode {
  id: string
  kind: OverviewKind
  label: string
  nodeName?: string
  parent: string | null
  children: string[]
  lines?: [from: number, to: number]
}

/** Zdroj dokumentu a uzly v poradí stromu (rodič pred deťmi). */
export interface DomOverviewData {
  kind: "dom-overview"
  source: string
  nodes: OverviewNode[]
}

const TOKEN = /<!--([\s\S]*?)-->|<\/([a-z][a-z0-9]*)\s*>|<([a-z][a-z0-9]*)[^>]*>|([^<]+)/g

function browserObjects(): OverviewNode[] {
  const object = (name: string): OverviewNode => ({ id: name, kind: "object", label: name, parent: "window", children: [] })
  return [
    { ...object("window"), parent: null, children: ["history", "location", "document", "navigator"] },
    object("history"),
    object("location"),
    { id: "document", kind: "document", label: "document", nodeName: "#document", parent: "window", children: [] },
    object("navigator"),
  ]
}

/** Postaví strom uzlov zo zdroja; textové uzly iba z bielych znakov vynechá. */
export function domOverview(source: string): DomOverviewData {
  const nodes = browserObjects()
  const open = [nodes.find((n) => n.id === "document")!]
  const lineAt = (index: number) => source.slice(0, index).split("\n").length
  const add = (node: Omit<OverviewNode, "id" | "parent" | "children">) => {
    const parent = open.at(-1)!
    const made = { ...node, id: `n${nodes.length}`, parent: parent.id, children: [] }
    parent.children.push(made.id)
    nodes.push(made)
    return made
  }
  for (const match of source.matchAll(TOKEN)) {
    const [, comment, closing, opening, text] = match
    const line = lineAt(match.index)
    const lines: [number, number] = [line, line]
    if (opening) {
      open.push(add({ kind: "element", label: `<${opening}>`, nodeName: opening.toUpperCase(), lines }))
    } else if (closing) {
      const node = open.pop()
      if (node?.nodeName !== closing.toUpperCase()) throw new ScenarioError(`koncová značka </${closing}> nesedí.`)
      node.lines![1] = line
    } else if (comment !== undefined) {
      add({ kind: "comment", label: `<!--${comment}-->`, nodeName: "#comment", lines })
    } else if (text.trim()) {
      add({ kind: "text", label: `„${text.trim()}“`, nodeName: "#text", lines })
    }
  }
  if (open.length !== 1) throw new ScenarioError("zdroj grafu DOM má neuzavretý prvok.")
  open[0].lines = [1, source.split("\n").length]
  return { kind: "dom-overview", source, nodes }
}
