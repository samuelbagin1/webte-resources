import { UsersIcon } from "lucide-react"

import { fieldsOf, formatValue } from "@/lib/diff/trace-diff"
import type { MemoryObject, MemoryValue } from "@/lib/scenario/trace-memory"
import { cn } from "@/lib/utils"

/** Props karty objektu. */
export type ObjectCardProps = {
  id: string
  object: MemoryObject
  /** Stav karty pred krokom; `undefined` znamená nový objekt. */
  previous?: MemoryObject
  /** Počet odkazov, ktoré vedú na kartu. */
  incoming: number
}

/** Hodnota poľa; odkaz je značka `#id`, z ktorej vychádza šípka. */
function Field({ owner, name, value, changed, fresh }: {
  owner: string
  name: string
  value: MemoryValue
  changed: boolean
  fresh: boolean
}) {
  const target = typeof value === "object" && value ? String(value.ref) : undefined
  return (
    <li data-changed={changed} className={cn("flex min-w-0 flex-wrap items-center justify-between gap-x-1 rounded-sm px-1", changed && "bg-diff-changed")}>
      <span className="min-w-0 wrap-anywhere">
        {changed && <span aria-hidden>~ </span>}
        {name}:
      </span>
      {target ? (
        <span data-arrow-to={target} data-arrow-key={`#${owner}.${name}`} data-fresh={fresh || changed} className="rounded border bg-muted px-1 font-semibold">
          #{target}
        </span>
      ) : (
        <span className="min-w-0 wrap-anywhere">{formatValue(value)}</span>
      )}
    </li>
  )
}

/** Karta objektu alebo poľa; zdieľanú kartu označí hrubý okraj, ikona a počet. */
export function ObjectCard({ id, object, previous, incoming }: ObjectCardProps) {
  const fresh = !previous
  const before = previous ? Object.fromEntries(fieldsOf(previous)) : {}
  return (
    <div
      data-card={id}
      data-shared={incoming > 1}
      className={cn(
        "min-w-0 rounded-lg border bg-card p-1",
        incoming > 1 && "border-2 border-foreground",
        fresh && "animate-in bg-diff-added duration-300 zoom-in-95 fade-in motion-reduce:animate-none"
      )}
    >
      <p className="flex flex-wrap items-center gap-x-1.5 px-1 font-sans text-[0.6875rem] text-muted-foreground">
        <strong className="font-mono text-foreground">#{id}</strong>
        {Array.isArray(object) ? "pole" : "objekt"}
        {fresh && <span className="font-semibold text-foreground">+ nový</span>}
        {incoming > 1 && (
          <span className="flex items-center gap-0.5 font-semibold text-foreground">
            <UsersIcon aria-hidden className="size-3" />
            {incoming} odkazy
          </span>
        )}
      </p>
      <ul>
        {fieldsOf(object).map(([name, value]) => (
          <Field
            key={name}
            owner={id}
            name={name}
            value={value}
            fresh={fresh}
            changed={!fresh && JSON.stringify(before[name]) !== JSON.stringify(value)}
          />
        ))}
      </ul>
    </div>
  )
}
