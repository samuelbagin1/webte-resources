import { ArrowDownIcon, ArrowRightIcon } from "lucide-react"
import type { ReactNode } from "react"

import { callText, describeCalls, paramsText, type CallLevel, type CallStatus } from "@/lib/scenario/trace-callbacks"
import { cn } from "@/lib/utils"

import type { CallbackProps } from "./callback-model"

/** Uzol: ešte nedosiahnutý je prerušovaný, zmenený v kroku má hrubý okraj. */
function Node({ reached, active, name, children }: { reached: boolean; active: boolean; name: string; children: ReactNode }) {
  return (
    <div
      data-node={name}
      data-reached={reached}
      data-active={active}
      className={cn(
        "w-full rounded-md border px-2 py-0.5 font-mono wrap-anywhere",
        reached ? "bg-card" : "border-dashed text-muted-foreground",
        active && "border-foreground bg-diff-added ring-1 ring-foreground"
      )}
    >
      {children}
    </div>
  )
}

function Down({ children }: { children: ReactNode }) {
  return (
    <p className="flex items-center gap-1 pl-2 text-muted-foreground">
      <ArrowDownIcon className="size-3.5 shrink-0 text-foreground" />
      <span className="min-w-0 wrap-anywhere">{children}</span>
    </p>
  )
}

function Level({ level, n, before, errors, body }: { level: CallLevel; body?: string; n: number; before: CallStatus; errors: boolean }) {
  const [error] = level.params
  const done = level.status === "done"
  const called = level.status !== "planned"
  const starts = called && before === "planned"
  const value = called ? level.arg : "?"
  return (
    <>
      <Node name={`call-${n}`} reached={called} active={starts}>
        {callText(level)}
      </Node>
      {body && (
        <>
          <Down>skok do function {level.fn}, h = {value}</Down>
          <Node name={`body-${n}`} reached={called} active={starts}>
            {body}
          </Node>
        </>
      )}
      <Down>neskôr hotovo(null, {value}) = callback {n}</Down>
      <Node name={`callback-${n}`} reached={done} active={done && before !== "done"}>
        <p>{done ? paramsText(level) : `(${level.params.join(", ")})`}</p>
        <p className={cn("flex flex-wrap items-center gap-x-1", errors ? "font-semibold text-foreground" : "text-muted-foreground")}>
          if ({error}) áno <ArrowRightIcon className="size-3 shrink-0" /> console.log({error})
        </p>
      </Node>
      <Down>nie, {error} je null</Down>
    </>
  )
}

/** Diagram postupu zhora nadol: volanie, telo volanej funkcie, callback s hodnotami, kontrola chyby, ďalšie volanie. */
export function CallbackFlow({ state, previous }: CallbackProps) {
  const { levels, last, body, errors = false } = state
  return (
    <section aria-label="Poradie volaní" data-slot="callback-flow" className="flex shrink-0 flex-col gap-2 border-t pt-2">
      <p className="text-xs font-medium text-muted-foreground">Poradie volaní</p>
      <div aria-hidden className="flex flex-col gap-0.5 text-[0.6875rem] leading-4">
        {levels.map((level, i) => (
          <Level key={i} level={level} body={body} n={i + 1} before={previous.levels[i]?.status ?? "planned"} errors={errors} />
        ))}
        {last && (
          <Node name="last" reached={last.done} active={last.done && !previous.last?.done}>
            {last.code}
          </Node>
        )}
      </div>
      <ol className="sr-only">
        {describeCalls(state).map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ol>
    </section>
  )
}
