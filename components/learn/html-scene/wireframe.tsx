import { nodeLabel, type DomNode } from "@/lib/css/dom-tree"
import { cn } from "@/lib/utils"

/** Props nákresu stránky. */
export type WireframeProps = {
  tree: readonly DomNode[]
  /** Cesty blokov, ktoré sa v tomto kroku premenovali. */
  highlight?: readonly string[]
  /** Prístupný názov nákresu. */
  label: string
}

/** Štítok bloku: `div#header` pre `div`, inak značka v lomených zátvorkách. */
function blockLabel(node: DomNode): string {
  return node.tag === "div" ? nodeLabel(node) : `<${node.tag}>`
}

function Blocks({
  nodes,
  highlight,
}: {
  nodes: readonly DomNode[]
  highlight: readonly string[]
}) {
  return (
    <ul className="flex flex-col gap-1.5">
      {nodes.map((node) => {
        const renamed = highlight.includes(node.path)
        return (
          <li
            key={node.path}
            data-renamed={renamed || undefined}
            className={cn(
              "flex flex-col gap-1.5 rounded-lg border-2 px-2 py-1.5 transition-colors duration-300 motion-reduce:transition-none",
              node.tag === "div"
                ? "border-dashed border-input"
                : "border-input bg-muted/40",
              renamed && "border-solid border-foreground bg-diff-changed"
            )}
          >
            <span className="font-mono text-xs">
              {blockLabel(node)}
              {renamed && <span className="ml-2 font-sans">zmenené</span>}
              {node.text && (
                <span className="ml-2 font-sans text-muted-foreground">
                  {node.text}
                </span>
              )}
            </span>
            {node.children.length > 0 && (
              <Blocks nodes={node.children} highlight={highlight} />
            )}
          </li>
        )
      })}
    </ul>
  )
}

/** Schematické bloky stránky so štítkami značiek. */
export function Wireframe({ tree, highlight = [], label }: WireframeProps) {
  return (
    <section
      aria-label={label}
      className="rounded-xl border bg-card p-3 text-card-foreground"
    >
      <h3 className="mb-2 text-xs font-medium text-muted-foreground">
        {label}
      </h3>
      <Blocks nodes={tree} highlight={highlight} />
    </section>
  )
}
