"use client"

import { LoaderIcon, LockIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { PROMISE_SOURCE } from "@/lib/async/promise-source"
import { cn } from "@/lib/utils"

import { ChangeLog } from "../change-log"
import { CodeBlock } from "../code-panel/code-block"
import { CopyButton } from "../code-panel/copy-button"
import { Explain } from "../explain"
import { summaryRow } from "../summary-row"
import { usePromiseDemo, type Call, type PromiseState } from "./use-promise-demo"

const STATES = ["pending", "fulfilled", "rejected"] as const
const BRANCHES = [
  { name: ".then", prefix: "then" },
  { name: ".catch", prefix: "catch" },
  { name: ".finally", prefix: "finally" },
]

function rows({ name, before }: Call, after: PromiseState) {
  const same = before.status === after.status
  const state = `stav: ${before.status} → ${after.status}${same ? " (nezmenené)" : ""}`
  const added = after.log.slice(before.log.length)
  return [
    `volanie: ${name}`,
    state,
    ...(same ? [] : [`hodnota: ${after.value}`]),
    ...(added.length ? added.map((line) => `konzola: + "${line}"`) : ["nové výpisy: žiadne"]),
  ].map(summaryRow)
}

function Status({ state }: { state: PromiseState }) {
  const settled = state.status !== "pending"
  return (
    <div className="flex min-w-0 flex-col gap-1.5 rounded-lg border bg-card p-2" data-status={state.status}>
      <ul aria-label="Stavy Promise" className="flex flex-wrap items-center gap-1 text-sm">
        {STATES.map((name) => {
          const on = name === state.status
          return (
            <li key={name} aria-current={on || undefined} className={cn("flex items-center gap-1 rounded-full border px-2.5 py-0.5", on ? "border-2 border-foreground bg-diff-changed font-semibold" : "border-dashed text-muted-foreground")}>
              {on && !settled && <LoaderIcon aria-hidden className="size-3.5 animate-spin motion-reduce:animate-none" />}
              {on && settled && <LockIcon aria-hidden className="size-3.5" />}
              {name}
            </li>
          )
        })}
      </ul>
      <p className="font-mono text-sm wrap-anywhere">hodnota: {state.value}</p>
    </div>
  )
}

function Branches({ state }: { state: PromiseState }) {
  const finished = state.log.includes("finally")
  return (
    <ul aria-label="Pripojené vetvy" className="grid grid-cols-3 gap-1.5 text-sm">
      {BRANCHES.map(({ name, prefix }) => {
        const ran = state.log.some((line) => line.startsWith(prefix))
        const text = ran ? "✓ spustený" : finished ? "↷ preskočený" : "… čaká"
        return (
          <li key={name} data-branch={prefix} className={cn("min-w-0 rounded-lg border p-1.5 text-center", ran && "border-2 border-foreground bg-diff-added", !ran && finished && "border-dashed bg-muted", ran && prefix === "catch" && "bg-diff-removed")}>
            <span className="block font-mono">{name}</span>
            <span className="text-xs">{text}</span>
          </li>
        )
      })}
    </ul>
  )
}

/**
 * Skutočný Promise, ktorý vyrovná študent. Po prvom `resolve` alebo `reject`
 * sa stav uzamkne; ďalšie volanie sa vykoná, ale nič nezmení.
 */
export function PromiseCard() {
  const { state, call, ready, settle, restart } = usePromiseDemo()
  const settled = state.status !== "pending"
  return (
    <section aria-label="Stav Promise" className="my-6 grid min-w-0 gap-3 md:grid-cols-2">
      <div className="order-2 min-w-0 rounded-xl border bg-muted/40 p-2 md:order-1">
        <div className="flex justify-end">
          <CopyButton text={PROMISE_SOURCE} />
        </div>
        <CodeBlock code={PROMISE_SOURCE} lang="javascript" />
      </div>
      <div className="order-1 flex min-w-0 flex-col gap-2 md:order-2">
        <Status state={state} />
        <div className="flex flex-wrap gap-2">
          <Button size="sm" disabled={!ready} onClick={() => settle("resolve")}>
            resolve(&quot;Anna&quot;)
          </Button>
          <Button size="sm" variant="outline" disabled={!ready} onClick={() => settle("reject")}>
            reject(new Error(&quot;chyba&quot;))
          </Button>
          <Button size="sm" variant="ghost" onClick={restart}>
            Nový Promise
          </Button>
        </div>
        <Branches state={state} />
        {call ? <ChangeLog rows={rows(call, state)} /> : <p className="text-sm text-muted-foreground">Vyber volanie a sleduj stav.</p>}
        <Explain text={settled ? "Stav je uzamknutý. Ďalšie `resolve` ani `reject` ho nezmení, môžeš to vyskúšať." : "Promise je `pending`, kým ho `resolve` alebo `reject` nevyrovná."} />
      </div>
    </section>
  )
}
