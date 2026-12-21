import { domTree, nodeLabel, type DomNode } from "@/lib/css/dom-tree"

function Branch({ nodes }: { nodes: readonly DomNode[] }) {
  return (
    <ul className="ml-3 flex flex-col gap-1 border-l border-input pl-3">
      {nodes.map((node) => (
        <li key={node.path} className="flex flex-col gap-1">
          <span className="w-fit rounded-md border bg-card px-2 py-0.5 font-mono text-xs">
            {nodeLabel(node)}
          </span>
          {node.children.length > 0 && <Branch nodes={node.children} />}
        </li>
      ))}
    </ul>
  )
}

/** Strom prvkov z HTML textu ako vnorený zoznam (kostra dokumentu). */
export function ElementTree({ html, label }: { html: string; label: string }) {
  return (
    <figure aria-label={label} className="my-4 flex flex-col gap-2">
      <Branch nodes={domTree(html)} />
      <figcaption className="text-xs text-muted-foreground">{label}</figcaption>
    </figure>
  )
}
