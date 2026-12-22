import { domLabel, isWhitespace } from "@/lib/dom/labels"
import type { DomNode } from "@/lib/dom/types"

/** Props stromu uzlov DOM. */
export type DomForestProps = {
  nodes: readonly DomNode[]
  current?: string | null
  matches?: readonly string[]
  changed?: readonly string[]
  onSelect?: (node: DomNode) => void
}

const TYPE: Record<number, string> = {
  1: "prvok", 3: "text", 8: "komentár", 9: "dokument", 10: "typ dokumentu", 11: "fragment",
}

function nodeMarks(node: DomNode, active: boolean, match: number, changed: readonly string[]) {
  return [
    active && "aktuálny uzol", match >= 0 && `zhoda ${match + 1}.`,
    changed.includes(node.id) && "zmena", node.implied && "pridal parser",
    isWhitespace(node) && "biele znaky",
  ].filter(Boolean)
}

function NodeLabel({ node, current, matches = [], changed = [], onSelect }: DomForestProps & { node: DomNode }) {
  const active = current === node.id
  const match = matches.indexOf(node.id)
  const marks = nodeMarks(node, active, match, changed)
  const label = (
    <>
      <span className="min-w-0 font-mono wrap-anywhere">{domLabel(node)}</span>
      <span className="min-w-0 text-xs wrap-anywhere text-muted-foreground">{[TYPE[node.nodeType], ...marks].filter(Boolean).join(" · ")}</span>
    </>
  )
  const color = { 1: "border-node-element/70", 3: "border-node-text/70", 8: "border-node-comment/70" }[node.nodeType] ?? "border-border"
  const style = `inline-flex max-w-full flex-wrap gap-x-2 gap-y-0.5 rounded-md border-l-2 px-2 py-1 text-left text-sm ${color} ${active || match >= 0 ? "bg-diff-added" : "bg-card"}`
  return onSelect ? (
    <button type="button" data-dom-node={node.id} aria-current={active || undefined} onClick={() => onSelect(node)}
      className={`${style} hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring`}>{label}</button>
  ) : <span data-dom-node={node.id} aria-current={active || undefined} className={style}>{label}</span>
}

function Branch({ node, graph, groups, ...props }: DomForestProps & {
  node: DomNode; graph: boolean; groups: Map<string | null, DomNode[]>
}) {
  const children = groups.get(node.id) ?? []
  return (
    <li className={graph ? "relative flex min-w-0 flex-col items-center gap-2" : "min-w-0"}>
      <NodeLabel node={node} {...props} />
      {children.length > 0 && (
        <ul role="list" className={graph
          ? "relative flex flex-wrap justify-center gap-2 border-t border-border pt-2 before:absolute before:left-1/2 before:top-[-0.5rem] before:h-2 before:border-l before:border-border"
          : "ml-1.5 flex flex-col gap-0.5 border-l border-border pl-1.5"}>
          {children.map((child) => <Branch key={child.id} node={child} graph={graph} groups={groups} {...props} />)}
        </ul>
      )}
    </li>
  )
}

/** Vykreslí hierarchiu ako sémantické vnorené zoznamy s klávesnicovými tlačidlami. */
export function DomForest({ graph, detached, ...props }: DomForestProps & { graph: boolean; detached?: boolean }) {
  const groups = new Map<string | null, DomNode[]>()
  for (const node of props.nodes) {
    if (node.connected === !!detached) continue
    const siblings = groups.get(node.parent) ?? []
    siblings.push(node)
    groups.set(node.parent, siblings)
  }
  const roots = groups.get(null) ?? []
  if (!roots.length) return null
  return (
    <ul role="list" className={graph ? "flex flex-wrap justify-center gap-2" : "flex flex-col gap-1"}>
      {roots.map((node) => <Branch key={node.id} node={node} graph={graph} groups={groups} {...props} />)}
    </ul>
  )
}
