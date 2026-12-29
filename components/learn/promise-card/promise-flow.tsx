import { ArrowDownIcon, CheckIcon } from "lucide-react"
import type { ReactNode } from "react"

import type { PromiseOutcome } from "@/lib/async/promise-source"
import { nodeMark, PROMISE_STEPS, PROMISE_VALUE, type NodeMark, type PromiseNode } from "@/lib/async/promise-steps"
import { cn } from "@/lib/utils"

/** Props diagramu: zvolený výsledok a počet vykonaných krokov. */
export type PromiseFlowProps = { outcome: PromiseOutcome; count: number }

const STYLE: Record<NodeMark, string> = {
  waiting: "border-dashed text-muted-foreground",
  active: "border-foreground bg-card ring-2 ring-foreground",
  passed: "border-foreground bg-card",
  skipped: "border-dashed bg-muted text-muted-foreground",
  done: "border-foreground bg-diff-added",
}

const reached = (mark: NodeMark) => mark === "active" || mark === "passed" || mark === "done"

function Arrow({ on, children }: { on: boolean; children?: ReactNode }) {
  return (
    <p className={cn("flex min-h-5 items-center justify-center gap-1", on ? "font-semibold" : "text-muted-foreground")}>
      <ArrowDownIcon className="size-3.5 shrink-0" />
      {children && <span className="min-w-0 font-mono wrap-anywhere">{children}</span>}
    </p>
  )
}

type NodeProps = PromiseFlowProps & {
  node: PromiseNode
  label?: string
  /** Poznámka pred krokom a po ňom. */
  before: string
  after: string
  /** Uzol niečo vypíše, preto má miesto na výpis. */
  prints?: boolean
}

/** Uzol diagramu; stav povie aj text, nie iba farba. */
function Node({ outcome, count, node, label = node, before, after, prints }: NodeProps) {
  const mark = nodeMark(outcome, count, node)
  const on = reached(mark)
  const output = PROMISE_STEPS[outcome].find((s) => s.node === node)?.output
  return (
    <div data-node={node} data-mark={mark} className={cn("flex w-full min-w-0 flex-col items-center rounded-md border px-2 py-1 text-center", STYLE[mark])}>
      <span className="inline-flex items-center gap-1 font-mono font-semibold wrap-anywhere">
        {mark === "done" && <CheckIcon aria-hidden className="size-3.5 shrink-0" />}
        {label}
      </span>
      <span className="wrap-anywhere">{on ? after : mark === "skipped" ? "preskočený" : before}</span>
      {prints && <span className="min-h-4 font-mono wrap-anywhere">{on && `konzola: ${output}`}</span>}
    </div>
  )
}

const SIDES = [
  { outcome: "ok", settle: "resolve(h)", state: "fulfilled", meaning: "splnený", handler: ".then" },
  { outcome: "fail", settle: "reject(chyba)", state: "rejected", meaning: "zamietnutý", handler: ".catch" },
] as const

/** Cesta Promise zhora nadol. Farbu dostane celá naraz, až keď prebehne `.finally`. */
export function PromiseFlow(props: PromiseFlowProps) {
  const on = (node: PromiseNode) => reached(nodeMark(props.outcome, props.count, node))
  return (
    <div role="group" aria-label="Cesta Promise" className="rounded-lg border bg-muted/30 p-2 text-xs leading-4">
      <Node {...props} node="call" label={'nacitaj("Anna")'} before="hneď vráti Promise" after="hneď vráti Promise" />
      <Arrow on={on("pending")} />
      <Node {...props} node="pending" before="čaká na výsledok" after="čaká na výsledok" />
      <div className="grid grid-cols-2 gap-3">
        {SIDES.map(({ outcome, settle, state, meaning, handler }) => (
          <div key={state} className="flex min-w-0 flex-col">
            <Arrow on={on(state)}>{settle}</Arrow>
            <Node {...props} node={state} before={meaning} after={`${meaning}: ${PROMISE_VALUE[outcome]}`} />
            <Arrow on={on(handler)} />
            <Node {...props} node={handler} before="čaká" after={`dostal ${PROMISE_VALUE[outcome]}`} prints />
            <Arrow on={on(".finally") && on(handler)} />
          </div>
        ))}
      </div>
      <Node {...props} node=".finally" before="spustí sa v oboch prípadoch" after="nedostane hodnotu" prints />
    </div>
  )
}
