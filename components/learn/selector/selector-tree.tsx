import { nodeLabel, type DomNode } from "@/lib/css/dom-tree"
import { cn } from "@/lib/utils"

/** Props mini stromu. */
export type SelectorTreeProps = {
  nodes: readonly DomNode[]
  /** Cesty zhôd v poradí dokumentu (poradie dáva číslo). */
  matched: readonly string[]
  selected: string | null
  onSelect: (path: string) => void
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
        <span className="block px-1 text-muted-foreground">
          <Label node={node} />
        </span>
      ) : (
        <button
          type="button"
          aria-pressed={props.selected === node.path}
          onClick={() => props.onSelect(node.path)}
          className={cn(
            "block min-h-6 w-full cursor-pointer rounded border px-1 text-left outline-offset-1 hover:bg-muted",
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

/** Strom prvkov, v ktorom sú zhody očíslované a dajú sa vybrať. */
export function SelectorTree(props: SelectorTreeProps) {
  return (
    <ul
      aria-label="Strom prvkov"
      className="max-h-64 overflow-auto font-mono text-xs leading-5"
      tabIndex={0}
    >
      {props.nodes.map((node) => (
        <Item key={node.path} {...props} node={node} />
      ))}
    </ul>
  )
}
