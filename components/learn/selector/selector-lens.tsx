import { findNode, nodeLabel, type DomNode } from "@/lib/css/dom-tree"
import { COMBINATOR_LABELS, type MatchedPart } from "@/lib/css/selector"

import { SelectorTree } from "./selector-tree"

/** Props `SelectorLens`. */
export type SelectorLensProps = {
  selector: string
  /** Strom z `domTree(html)`. */
  tree: readonly DomNode[]
  matches: readonly { path: string; why: readonly MatchedPart[][] }[]
  selected: string | null
  onSelect: (path: string) => void
  /** Vlastnosť a cesty prvkov, ktoré jej hodnotu prevzali od rodiča. */
  inherited?: { prop: string; paths: readonly string[] }
}

/** „1 zhoda“, „3 zhody“, „0 zhôd“. */
function countText(n: number): string {
  if (n === 1) return "1 zhoda"
  return n >= 2 && n <= 4 ? `${n} zhody` : `${n} zhôd`
}

function Chain({
  chain,
  tree,
}: {
  chain: readonly MatchedPart[]
  tree: readonly DomNode[]
}) {
  const name = (path: string) => {
    const node = findNode(tree, path)
    if (!node) return path
    return node.text ? `${nodeLabel(node)} „${node.text}“` : nodeLabel(node)
  }
  return (
    <ol className="flex flex-col gap-0.5">
      {chain.map((part) => (
        <li key={`${part.compound}-${part.path}`}>
          {part.combinator && (
            <span className="block pl-3 text-muted-foreground">
              {COMBINATOR_LABELS[part.combinator]}
            </span>
          )}
          <code className="rounded border border-input px-1 font-mono">
            {part.compound}
          </code>{" "}
          vybral <span className="font-mono">{name(part.path)}</span>
        </li>
      ))}
    </ol>
  )
}

/**
 * `SelectorLens`: selektor, počet zhôd, strom prvkov so zhodami a pre vybranú
 * zhodu rozpis, ktorá časť selektora vybrala ktorý prvok.
 */
export function SelectorLens(props: SelectorLensProps) {
  const { selector, tree, matches, selected } = props
  const why = matches.find((m) => m.path === selected)?.why ?? []
  return (
    <section
      aria-label="Zhody selektora"
      className="flex flex-col gap-2 rounded-xl border bg-card p-3 text-card-foreground"
    >
      <p className="flex flex-wrap items-baseline gap-x-2 text-sm">
        <code className="font-mono font-semibold">{selector}</code>
        <span className="text-muted-foreground">
          {countText(matches.length)}
        </span>
      </p>
      {selector.includes(":hover") && (
        <p className="text-xs text-muted-foreground">
          <code className="font-mono">:hover</code> platí iba, kým je myš nad
          prvkom, preto sa tu nepočíta.
        </p>
      )}
      <SelectorTree
        nodes={tree}
        matched={matches.map((m) => m.path)}
        selected={selected}
        onSelect={props.onSelect}
        inherited={props.inherited?.paths}
      />
      {!!props.inherited?.paths.length && (
        <p className="text-xs text-muted-foreground">
          Šípka vedie od rodiča k prvku, ktorý od neho prevzal{" "}
          <code className="font-mono text-foreground">{props.inherited.prop}</code>.
        </p>
      )}
      {why.length > 0 && (
        <div className="flex flex-col gap-2 border-t pt-2 text-xs">
          <p className="font-medium">Prečo je vybraný</p>
          {why.map((chain, i) => (
            <Chain key={i} chain={chain} tree={tree} />
          ))}
        </div>
      )}
    </section>
  )
}
