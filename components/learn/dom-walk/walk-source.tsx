import { sourcePieces, type WalkNode } from "@/lib/dom/walk"
import { cn } from "@/lib/utils"

type WalkSourceProps = { source: string; node?: WalkNode }

/** HTML zdroj s vyznačeným zápisom vybraného uzla; pri odsadení ukáže aj Enter. */
export function WalkSource({ source, node }: WalkSourceProps) {
  return (
    <pre
      data-walk-source
      className="font-mono text-sm leading-7 wrap-anywhere whitespace-pre-wrap [font-variant-ligatures:none]"
    >
      <code>
        {sourcePieces(source).map(({ text, from, to }) => {
          const on = node && from >= node.from && to <= node.to
          return (
            <span
              key={from}
              data-on={on || undefined}
              className={cn(
                text.startsWith("<") && "text-node-element",
                on && "bg-diff-changed"
              )}
            >
              {on && text.startsWith("\n") && <span aria-hidden="true">↵</span>}
              {text}
            </span>
          )
        })}
      </code>
    </pre>
  )
}
