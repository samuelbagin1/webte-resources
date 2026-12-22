"use client"

import { LockIcon } from "lucide-react"
import { useRef } from "react"

import { Badge } from "@/components/ui/badge"
import { fieldsOf, formatValue } from "@/lib/diff/trace-diff"
import { describeMemory, type MemoryState, type MemoryValue } from "@/lib/scenario/trace-memory"
import { cn } from "@/lib/utils"

import { ArrowLayer } from "./arrow-layer"
import { ObjectCard } from "./object-card"
import { useArrows } from "./use-arrows"

/** Props diagramu pamäte. */
export type MemoryDiagramProps = {
  state: MemoryState
  /** Stav pred krokom, voči nemu sa zvýraznia zmeny. */
  previous: MemoryState
  /** `const`, `let` alebo `var` podľa mena premennej. */
  declarations?: Record<string, string>
}

const targetOf = (value: MemoryValue) =>
  typeof value === "object" && value ? String(value.ref) : undefined

/** Koľko premenných a polí odkazuje na každý objekt. */
function incomingCounts({ vars, objects }: MemoryState) {
  const values = [...Object.values(vars), ...Object.values(objects).flatMap((o) => fieldsOf(o).map(([, v]) => v))]
  const counts = new Map<string, number>()
  for (const id of values.map(targetOf)) if (id) counts.set(id, (counts.get(id) ?? 0) + 1)
  return counts
}

/** Objekty priamo z premenných idú do prvého stĺpca, vnorené do druhého. */
function columns({ vars, objects }: MemoryState): string[][] {
  const direct = new Set(Object.values(vars).map(targetOf))
  const ids = Object.keys(objects)
  return [ids.filter((id) => direct.has(id)), ids.filter((id) => !direct.has(id))].filter((c) => c.length)
}

function Variable({ name, value, kind, changed }: { name: string; value: MemoryValue; kind?: string; changed: boolean }) {
  const target = targetOf(value)
  return (
    <li data-var={name} data-changed={changed} className={cn("rounded-lg border px-1.5 py-0.5", changed && "bg-diff-changed")}>
      <p className="flex items-center gap-1 font-sans text-[0.6875rem] text-muted-foreground">
        {kind === "const" && <LockIcon aria-hidden className="size-3" />}
        {kind}
        {changed && <span aria-hidden>~</span>}
      </p>
      <p className="flex items-center justify-between gap-1">
        <span className="wrap-anywhere">{name}</span>
        {target ? (
          <span data-arrow-to={target} data-arrow-key={name} data-fresh={changed} className="rounded border bg-muted px-1 font-semibold">
            #{target}
          </span>
        ) : (
          <strong className="rounded bg-muted px-1">{formatValue(value)}</strong>
        )}
      </p>
    </li>
  )
}

function Graph({ state, previous, declarations = {} }: MemoryDiagramProps) {
  const root = useRef<HTMLDivElement>(null)
  const arrows = useArrows(root, state)
  const counts = incomingCounts(state)
  const cards = columns(state)
  const layout = ["grid-cols-1", "grid-cols-[auto_minmax(0,1fr)]", "grid-cols-[auto_minmax(0,1fr)_minmax(0,1fr)]"]
  return (
    <div ref={root} aria-hidden className={cn("relative grid items-start gap-x-6 font-mono text-xs leading-5 @md:gap-x-10", layout[cards.length])}>
      <ul className="flex max-w-40 min-w-24 flex-col gap-1.5">
        {Object.entries(state.vars).map(([name, value]) => (
          <Variable
            key={name}
            name={name}
            value={value}
            kind={declarations[name]}
            changed={!(name in previous.vars) || JSON.stringify(previous.vars[name]) !== JSON.stringify(value)}
          />
        ))}
      </ul>
      {cards.map((ids, column) => (
        <div key={column} className="flex min-w-0 flex-col gap-1.5">
          {ids.map((id) => (
            <ObjectCard key={id} id={id} object={state.objects[id]} previous={previous.objects[id]} incoming={counts.get(id) ?? 0} />
          ))}
        </div>
      ))}
      <ArrowLayer arrows={arrows} />
    </div>
  )
}

/** Model pamäte: premenné vľavo, objekty vpravo, šípky ukazujú odkazy. */
export function MemoryDiagram(props: MemoryDiagramProps) {
  const empty = Object.keys(props.state.vars).length === 0
  return (
    <section aria-label="Model pamäte" className="@container flex min-w-0 flex-col gap-2 rounded-xl border bg-muted/30 p-2">
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="outline">model</Badge>
        <span className="text-xs text-muted-foreground">
          Premenné a objekty. Kde ich engine ukladá, špecifikácia neurčuje.
        </span>
      </div>
      {empty ? <p className="text-xs text-muted-foreground">Zatiaľ žiadne premenné.</p> : <Graph {...props} />}
      <ul className="sr-only">
        {describeMemory(props.state).map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
    </section>
  )
}
