"use client"

import { findNode, nodeLabel, type DomNode } from "@/lib/css/dom-tree"
import { LANE, parentPath, sourcesOf } from "@/lib/css/inherit-arrows"
import { cn } from "@/lib/utils"

import { InheritArrows } from "./inherit-arrows"
import { useInheritArrows } from "./use-inherit-arrows"

/** Props mini stromu. */
export type SelectorTreeProps = {
  nodes: readonly DomNode[]
  /** Cesty zhôd v poradí dokumentu (poradie dáva číslo). */
  matched: readonly string[]
  selected: string | null
  onSelect: (path: string) => void
  /** Cesty prvkov, ktoré prevzali hodnotu od rodiča; vedie k nim šípka. */
  inherited?: readonly string[]
}

const NONE: readonly string[] = []

/** Pôvod hodnoty pre čítače, šípka je iba obrázok. */
function Origin({ node, nodes, inherited }: { node: DomNode } & Pick<SelectorTreeProps, "nodes" | "inherited">) {
  if (!inherited?.includes(node.path)) return null
  const parent = findNode(nodes, parentPath(node.path))
  return parent ? <span className="sr-only"> (hodnota od {nodeLabel(parent)})</span> : null
}

function Label({ node }: { node: DomNode }) {
  return (
    <>
      <span>{nodeLabel(node)}</span>
      {node.attrs && (
        <span className="text-muted-foreground"> [{node.attrs}]</span>
      )}
      {node.text && (
        <span className="font-sans text-muted-foreground"> {node.text}</span>
      )}
    </>
  )
}

function Item({ node, ...props }: { node: DomNode } & SelectorTreeProps) {
  const at = props.matched.indexOf(node.path)
  return (
    <li>
      {at < 0 ? (
        <span className="block min-h-6 border border-transparent px-1 text-muted-foreground">
          <span data-node={node.path}>
            <Label node={node} />
          </span>
          <Origin {...props} node={node} />
        </span>
      ) : (
        <button
          type="button"
          data-node={node.path}
          aria-pressed={props.selected === node.path}
          onClick={() => props.onSelect(node.path)}
          className={cn(
            "block min-h-6 w-full cursor-pointer rounded border px-1 text-left outline-offset-1 transition-[background-color,border-color] duration-150 ease-[ease] hover:bg-muted starting:border-transparent starting:bg-transparent",
            props.selected === node.path
              ? "border-primary bg-muted font-semibold"
              : "border-input"
          )}
        >
          <span className="mr-1 rounded-sm bg-primary px-1 text-[10px] text-primary-foreground">
            {at + 1}
          </span>
          <span className="sr-only">zhoda: </span>
          <Label node={node} />
          <Origin {...props} node={node} />
        </button>
      )}
      {node.children.length > 0 && (
        <ul className="ml-2 border-l pl-2">
          {node.children.map((child) => (
            <Item key={child.path} {...props} node={child} />
          ))}
        </ul>
      )}
    </li>
  )
}

/** Strom prvkov, v ktorom sú zhody očíslované a dajú sa vybrať; šípky ukážu, od koho prvok zdedil hodnotu. */
export function SelectorTree(props: SelectorTreeProps) {
  const inherited = props.inherited ?? NONE
  const { root, arrows } = useInheritArrows(inherited)
  return (
    <ul
      ref={root}
      aria-label="Strom prvkov"
      className="relative max-h-72 overflow-auto font-mono text-xs leading-5"
      tabIndex={0}
      style={inherited.length ? { paddingRight: LANE * (sourcesOf(inherited).length + 1) } : undefined}
    >
      {props.nodes.map((node) => (
        <Item key={node.path} {...props} node={node} />
      ))}
      {arrows.length > 0 && (
        <li aria-hidden>
          <InheritArrows arrows={arrows} />
        </li>
      )}
    </ul>
  )
}
