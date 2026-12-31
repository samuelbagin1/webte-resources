import { walkLabel, type WalkNode } from "@/lib/dom/walk"
import { cn } from "@/lib/utils"

import styles from "./walk-graph.module.css"

type WalkGraphProps = {
  nodes: readonly WalkNode[]
  current: string | null
  /** Textové uzly sú stlmené a nedajú sa vybrať. */
  elementsOnly: boolean
  onSelect: (id: string) => void
}

function Branch({ node, ...props }: WalkGraphProps & { node: WalkNode }) {
  const { nodes, current, elementsOnly, onSelect } = props
  const text = node.kind === "text"
  const on = node.id === current
  return (
    <li className={styles.branch}>
      <button
        type="button"
        data-walk-node={node.id}
        aria-label={`${text ? "text" : "prvok"} ${walkLabel(node)}`}
        aria-current={on || undefined}
        disabled={text && elementsOnly}
        onClick={() => onSelect(node.id)}
        className={cn(
          "min-h-8 cursor-pointer border bg-raised px-1 font-mono text-[0.6875rem] whitespace-pre [font-variant-ligatures:none] hover:bg-accent disabled:cursor-default disabled:border-dashed disabled:text-muted-foreground @lg:px-2 @lg:text-sm",
          text
            ? "rounded-full border-node-text"
            : "rounded-md border-node-element",
          on &&
            "bg-diff-changed outline-2 outline-offset-2 outline-foreground outline-solid hover:bg-diff-changed"
        )}
      >
        {walkLabel(node)}
      </button>
      {node.children.length > 0 && (
        <ul role="list" className={styles.children}>
          {node.children.map((id) => (
            <Branch
              key={id}
              {...props}
              node={nodes.find((one) => one.id === id)!}
            />
          ))}
        </ul>
      )}
    </li>
  )
}

/** Graf uzlov zhora nadol vrátane textu z odsadenia; klik vyberie uzol. */
export function WalkGraph(props: WalkGraphProps) {
  return (
    <div
      role="group"
      aria-label="Graf uzlov"
      className="-mx-3 overflow-x-auto px-1 py-2 @lg:mx-0"
    >
      <ul role="list" className="mx-auto w-fit">
        <Branch {...props} node={props.nodes[0]} />
      </ul>
    </div>
  )
}
