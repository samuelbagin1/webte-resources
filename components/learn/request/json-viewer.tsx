"use client"

import { Tree, TreeGroup, TreeItem, TreeItemIndicator, TreeItemLabel } from "@ui-sdk/react/tree"
import { ChevronRightIcon } from "lucide-react"

import { cn } from "@/lib/utils"

/** Props stromu JSON. */
export type JsonViewerProps = {
  value: unknown
  /** Prístupný názov stromu. */
  label: string
  /** Kľúč, ktorého riadky sa zvýraznia. */
  highlight?: string
  /** Názov koreňa stromu. */
  root?: string
}

type Node = { id: string; key: string; value: unknown }

const isBranch = (value: unknown): value is object => typeof value === "object" && value !== null

const childrenOf = ({ id, value }: Node): Node[] =>
  isBranch(value) ? Object.entries(value).map(([key, child]) => ({ id: `${id}.${key}`, key, value: child })) : []

function preview(value: unknown): string {
  if (Array.isArray(value)) return `pole (${value.length})`
  if (isBranch(value)) return `objekt, vlastností: ${Object.keys(value).length}`
  return JSON.stringify(value)
}

function Item({ node, highlight }: { node: Node; highlight?: string }) {
  const children = childrenOf(node)
  const on = node.key === highlight
  return (
    <TreeItem value={node.id}>
      <TreeItemLabel
        className={cn(
          "flex min-w-0 cursor-default items-baseline gap-1 rounded-sm px-1 pl-[calc(var(--tree-level,1)*0.75rem-0.5rem)] outline-ring focus-visible:outline-2",
          on && "bg-diff-changed"
        )}
      >
        {children.length > 0 ? (
          <TreeItemIndicator className="inline-flex self-center transition-transform data-expanded:rotate-90 motion-reduce:transition-none">
            <ChevronRightIcon aria-hidden className="size-3" />
          </TreeItemIndicator>
        ) : (
          <span aria-hidden className="inline-block w-3" />
        )}
        <span className="font-semibold">
          {on && <span aria-hidden>▶ </span>}
          {node.key}:
        </span>
        <span className="min-w-0 wrap-anywhere">{preview(node.value)}</span>
      </TreeItemLabel>
      {children.length > 0 && (
        <TreeGroup>
          {children.map((child) => (
            <Item key={child.id} node={child} highlight={highlight} />
          ))}
        </TreeGroup>
      )}
    </TreeItem>
  )
}

/** Rozbaľovací strom hodnoty z JSON; ovláda sa šípkami. */
export function JsonViewer({ value, label, highlight, root: name = "data" }: JsonViewerProps) {
  const root: Node = { id: "data", key: name, value }
  const open = ["data", ...childrenOf(root).filter((n) => isBranch(n.value)).map((n) => n.id)]
  return (
    <Tree aria-label={label} defaultExpanded={open} className="min-w-0 font-mono text-xs leading-5">
      <Item node={root} highlight={highlight} />
    </Tree>
  )
}
