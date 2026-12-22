"use client"

import { useRef, useState } from "react"

import { Button } from "@/components/ui/button"
import type { CodeLink, LinkedCodeData, LinkedSide } from "@/lib/scenario/linked-code"
import { cn } from "@/lib/utils"

import { CodeLineContent, TOKEN_COLORS } from "../code-panel/code-block"
import { CopyButton } from "../code-panel/copy-button"
import { useHighlightedLines } from "../code-panel/use-highlighted-lines"
import { Explain } from "../explain"

type SideProps = {
  side: LinkedSide
  marked: number[]
  /** Skupina, do ktorej patrí riadok; `undefined`, ak do žiadnej. */
  linkOf: (line: number) => string | undefined
  onHover: (id: string) => void
}

function Side({ side, marked, linkOf, onHover }: SideProps) {
  const root = useRef<HTMLPreElement>(null)
  const tokens = useHighlightedLines(side.code, "javascript", root)
  return (
    <section aria-label={side.label} className="min-w-0 rounded-xl border bg-muted/40 p-2">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-medium">{side.label}</h3>
        <CopyButton text={side.code} />
      </div>
      <pre ref={root} tabIndex={0} className="overflow-x-auto font-mono text-xs leading-5">
        <code className={TOKEN_COLORS}>
          {side.code.split("\n").map((line, i) => {
            const on = marked.includes(i + 1)
            const id = linkOf(i + 1)
            return (
              <span
                key={i}
                data-line={i + 1}
                data-linked={on}
                onMouseEnter={id ? () => onHover(id) : undefined}
                className={cn("block min-h-5 border-l-4 border-transparent pl-1 whitespace-pre", on && "border-foreground bg-diff-changed")}
              >
                <CodeLineContent text={line} tokens={tokens?.[i]} />
              </span>
            )
          })}
        </code>
      </pre>
    </section>
  )
}

const linkAt = (links: CodeLink[], side: "left" | "right") => (line: number) =>
  links.find((l) => l[side].includes(line))?.id

/**
 * Dva zápisy vedľa seba. Skupinu riadkov vyberie tlačidlo (aj z klávesnice)
 * alebo prechod myšou nad riadkom; vybrané riadky majú pruh a pozadie.
 */
export function LinkedCode({ data }: { data: LinkedCodeData }) {
  const [active, setActive] = useState(data.links[0].id)
  const link = data.links.find((l) => l.id === active)!
  return (
    <section aria-label={`${data.left.label} a ${data.right.label}`} className="my-4 flex min-w-0 flex-col gap-2">
      <div role="group" aria-label="Prepojené časti" className="flex flex-wrap gap-1.5">
        {data.links.map((l) => (
          <Button key={l.id} size="sm" variant={l.id === active ? "default" : "outline"} aria-pressed={l.id === active} onClick={() => setActive(l.id)} onFocus={() => setActive(l.id)}>
            {l.label}
          </Button>
        ))}
      </div>
      <Explain text={link.note} />
      <div className="grid min-w-0 gap-2 md:grid-cols-2">
        <Side side={data.left} marked={link.left} linkOf={linkAt(data.links, "left")} onHover={setActive} />
        <Side side={data.right} marked={link.right} linkOf={linkAt(data.links, "right")} onHover={setActive} />
      </div>
    </section>
  )
}
