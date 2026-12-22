import { domLabel, domValueText } from "@/lib/dom/labels"
import type { DomSnapshot } from "@/lib/dom/types"

function Values({ values, nodes }: Pick<DomSnapshot, "values" | "nodes">) {
  return (
    <dl className="grid min-w-0 gap-x-3 rounded-lg border px-2 py-1 @min-[24rem]:grid-cols-2" aria-label="Výsledné hodnoty">
      {Object.entries(values).map(([name, value]) => {
        const node = nodes.find((node) => node.id === value.nodes[0])
        const pointer = node && value.nodes.length === 1 ? domLabel(node) : undefined
        return (
          <div key={name} className="flex min-w-0 flex-wrap items-baseline gap-x-2 py-1 text-xs wrap-anywhere">
            <dt className="min-w-0 font-mono text-muted-foreground">{name}</dt>
            <dd className="min-w-0">
              <code>{domValueText(value)}</code>
              {pointer && pointer !== value.text && <> → <code>{pointer}</code></>}
              {pointer && value.length === undefined && <span className="ml-1 text-muted-foreground">{value.type}</span>}
            </dd>
          </div>
        )
      })}
    </dl>
  )
}

/** Zobrazí reálne návratové hodnoty a konzolu vrátane výnimky z lekcie. */
export function DomResults({ snapshot }: { snapshot: DomSnapshot }) {
  const { error, values, nodes } = snapshot
  const output = snapshot.console.slice(snapshot.consoleStart ?? 0)
  return (
    <>
      {Object.keys(values).length > 0 && <Values values={values} nodes={nodes} />}
      {(output.length > 0 || error) && (
        <section aria-label="Konzola" className="rounded-lg border p-2">
          <h3 className="text-sm font-medium">Konzola</h3>
          <ul className="mt-1 space-y-1 font-mono text-xs wrap-anywhere">
            {output.map(({ level, args, line }, i) => <li key={i}>Riadok {line} · {level} · {args.join(" ")}</li>)}
            {error && <li className="rounded bg-diff-removed p-1">Riadok {error.line} · {error.name} · {error.message}</li>}
          </ul>
        </section>
      )}
    </>
  )
}
