import { fieldsOf, formatValue } from "@/lib/diff/trace-diff"
import type { MemoryValue } from "@/lib/scenario/trace-memory"
import { cn } from "@/lib/utils"

/** Stav karty z pohľadu dosiahnuteľnosti a fázy zberu. */
export type ReachStatus = "root" | "reachable" | "unreachable" | "marked" | "unmarked"

const STATUS_TEXT: Record<ReachStatus, string> = {
  root: "koreň",
  reachable: "dosiahnuteľný",
  unreachable: "nedosiahnuteľný",
  marked: "✓ označený",
  unmarked: "✕ neoznačený",
}

/** Odkaz (`#3`, z neho vychádza šípka) alebo hodnota poľa. */
export function ReachValue({ name, value, fresh, dashed }: {
  name: string
  value: MemoryValue
  fresh: boolean
  dashed: boolean
}) {
  if (typeof value !== "object" || !value) {
    return <span className="min-w-0 wrap-anywhere">{formatValue(value)}</span>
  }
  return (
    <span data-arrow-to={value.ref} data-arrow-key={name} data-fresh={fresh} data-dashed={dashed} className="rounded border bg-muted px-1 font-semibold">
      #{value.ref}
    </span>
  )
}

/** Props karty grafu. */
export type ReachCardProps = {
  id: string
  name: string
  object: object
  previous?: object
  status: ReachStatus
  style: React.CSSProperties
}

/** Karta objektu; stav nesie text a tvar okraja, nie iba farba. */
export function ReachCard({ id, name, object, previous, status, style }: ReachCardProps) {
  const dead = status === "unreachable" || status === "unmarked"
  const before = previous ? Object.fromEntries(fieldsOf(previous as Record<string, MemoryValue>)) : {}
  return (
    <div
      data-card={id}
      data-status={status}
      style={style}
      className={cn(
        "min-w-0 self-start rounded-lg border bg-card px-1 py-0.5",
        status === "marked" && "border-2 border-foreground",
        dead && "border-2 border-dashed border-muted-foreground bg-muted"
      )}
    >
      <p className="font-semibold">{status === "root" ? name : `#${id} ${name}`}</p>
      <p className="font-sans text-[0.6875rem] leading-4">{STATUS_TEXT[status]}</p>
      <ul>
        {fieldsOf(object as Record<string, MemoryValue>).map(([key, value]) => {
          const changed = !!previous && JSON.stringify(before[key]) !== JSON.stringify(value)
          return (
            <li key={key} data-changed={changed} className={cn("flex flex-wrap items-center justify-between gap-x-1 rounded-sm", changed && "bg-diff-changed")}>
              <span className="min-w-0 wrap-anywhere">
                {changed && <span aria-hidden>~ </span>}
                {key}:
              </span>
              <ReachValue name={`${name}.${key}`} value={value} fresh={changed} dashed={dead} />
            </li>
          )
        })}
      </ul>
    </div>
  )
}
