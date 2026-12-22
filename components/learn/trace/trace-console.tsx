import type { TraceOutput } from "@/lib/scenario/trace"
import { cn } from "@/lib/utils"

/** Props konzoly trace scény. */
export type TraceConsoleProps = {
  log: readonly TraceOutput[]
  /** Koľko posledných výpisov pribudlo v aktuálnom kroku. */
  added: number
}

/** Výpisy s označením `[Riadok N]`; nové sú zvýraznené a majú `+`. */
export function TraceConsole({ log, added }: TraceConsoleProps) {
  return (
    <section aria-label="Konzola" className="rounded-xl border bg-card p-3">
      <h3 className="text-xs font-medium text-muted-foreground">Konzola</h3>
      {log.length === 0 && <p className="text-xs text-muted-foreground">Zatiaľ bez výpisu.</p>}
      <ol className="mt-1 font-mono text-xs leading-5">
        {log.map((out, i) => {
          const isNew = i >= log.length - added
          return (
            <li key={i} className={cn("flex flex-wrap gap-x-2 rounded-sm px-1", isNew && "bg-diff-added")}>
              <span>[Riadok {out.line}]</span>
              <span className="min-w-0 wrap-anywhere">
                {isNew && <span aria-hidden>+ </span>}
                {out.text}
              </span>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
