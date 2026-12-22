"use client"

import { Progress } from "@ui-sdk/react/progress"
import { useState } from "react"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { TASKS, combinatorSource, type Combinator } from "@/lib/async/combinator-source"

import { ChangeLog } from "../change-log"
import { CodeBlock } from "../code-panel/code-block"
import { CopyButton } from "../code-panel/copy-button"
import { Explain } from "../explain"
import { summaryRow } from "../summary-row"
import { useCombinator, type CombinatorRun } from "./use-combinator"

const KINDS: Combinator[] = ["all", "race"]

const EXPLAIN: Record<Combinator, string> = {
  all: "`Promise.all` čaká na všetky hodnoty. Pri prvom zamietnutí sa zamietne hneď, ostatné operácie však bežia ďalej.",
  race: "`Promise.race` prevezme výsledok prvého vyrovnaného Promise, aj keď je to zamietnutie. Ostatné operácie bežia ďalej.",
}

const STATUS = { fulfilled: "✓ splnená", rejected: "✗ zamietnutá" }

function rows(kind: Combinator, result: NonNullable<CombinatorRun["result"]>) {
  const rejected = result.line.startsWith("catch")
  return [
    `Promise.${kind}: pending → ${rejected ? "rejected" : "fulfilled"} po ${Math.round(result.at)} ms`,
    `konzola: + "${result.line}"`,
    ...(result.running.length ? [`ešte bežia: ${result.running.join(", ")}`] : []),
  ].map(summaryRow)
}

function Bar({ name, ms, status, elapsed }: { name: string; ms: number; status?: keyof typeof STATUS; elapsed: number }) {
  const value = status ? 100 : Math.min(99, Math.round((elapsed / ms) * 100))
  return (
    <li className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 text-sm" data-task={name} data-status={status ?? "pending"}>
      <span className="font-mono">
        {name} · {ms} ms
      </span>
      <Progress value={value} max={100} aria-label={`Úloha ${name}`} className="h-3 overflow-hidden rounded-full border border-input">
        <div className={status === "rejected" ? "h-full bg-destructive" : "h-full bg-primary"} style={{ width: `${value}%` }} />
      </Progress>
      <span className="min-w-24 text-xs tabular-nums">{status ? STATUS[status] : `beží ${value} %`}</span>
    </li>
  )
}

/** Tri skutočné paralelné Promise pod `Promise.all` alebo `Promise.race`. */
export function PromiseCombinators() {
  const [kind, setKind] = useState<Combinator>("all")
  const [fail, setFail] = useState(false)
  const { run, start, clear } = useCombinator()
  const failing = fail ? "B" : undefined
  const source = combinatorSource(kind, failing)
  return (
    <section aria-label="Promise.all a Promise.race" className="my-6 grid min-w-0 gap-3 md:grid-cols-2">
      <div className="order-2 min-w-0 rounded-xl border bg-muted/40 p-2 md:order-1">
        <div className="flex justify-end">
          <CopyButton text={source} />
        </div>
        <CodeBlock code={source} lang="javascript" />
      </div>
      <div className="order-1 flex min-w-0 flex-col gap-2 md:order-2">
        <div role="group" aria-label="Kombinátor" className="flex flex-wrap items-center gap-2">
          {KINDS.map((k) => (
            <Button key={k} size="sm" variant={k === kind ? "default" : "outline"} aria-pressed={k === kind} onClick={() => { setKind(k); clear() }}>
              Promise.{k}
            </Button>
          ))}
          <label className="flex items-center gap-2 text-sm">
            <Checkbox checked={fail} onCheckedChange={(v) => { setFail(v === true); clear() }} />
            B zlyhá
          </label>
        </div>
        <Button size="sm" className="w-fit" onClick={() => start(kind, failing)}>
          Spusti úlohy
        </Button>
        <ul aria-label="Úlohy" className="flex flex-col gap-1.5">
          {TASKS.map((task, i) => (
            <Bar key={task.name} {...task} status={run?.tasks[i]} elapsed={run?.elapsed ?? 0} />
          ))}
        </ul>
        {run?.result && <ChangeLog rows={rows(kind, run.result)} />}
        <Explain text={EXPLAIN[kind]} />
      </div>
    </section>
  )
}
