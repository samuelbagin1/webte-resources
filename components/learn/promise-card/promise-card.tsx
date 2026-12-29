"use client"

import { CheckIcon, ChevronRightIcon, PauseIcon, PlayIcon, RotateCcwIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { PROMISE_SOURCE, type PromiseOutcome } from "@/lib/async/promise-source"

import { CodeBlock } from "../code-panel/code-block"
import { CopyButton } from "../code-panel/copy-button"
import { Explain } from "../explain"
import { RunConsole } from "../run-console"
import { PromiseFlow } from "./promise-flow"
import { usePromiseSteps } from "./use-promise-steps"

const OUTCOMES: { id: PromiseOutcome; label: string }[] = [
  { id: "ok", label: "Úspech" },
  { id: "fail", label: "Chyba" },
]

/** Cesta Promise po krokoch: kód, konzola a diagram pre úspech aj chybu. */
export function PromiseCard() {
  const { outcome, count, steps, finished, running, choose, next, toggle, reset } = usePromiseSteps()
  const step = steps[count - 1]
  const lines = steps.slice(0, count).flatMap((s) => s.output ?? [])

  return (
    <section aria-label="Stav Promise" className="my-6 grid min-w-0 gap-3 md:grid-cols-2">
      <div className="order-2 flex min-w-0 flex-col gap-3 md:order-1">
        <div className="min-w-0 rounded-xl border bg-muted/40 p-2">
          <div className="flex justify-end">
            <CopyButton text={PROMISE_SOURCE[outcome]} />
          </div>
          <CodeBlock code={PROMISE_SOURCE[outcome]} lang="javascript" marked={step?.lines} />
        </div>
        <RunConsole lines={lines} />
      </div>
      <div className="order-1 flex min-w-0 flex-col gap-3 md:order-2">
        <div role="group" aria-label="Ako načítanie dopadne" className="flex flex-wrap gap-2">
          {OUTCOMES.map(({ id, label }) => (
            <Button key={id} size="sm" variant={id === outcome ? "secondary" : "outline"} aria-pressed={id === outcome} onClick={() => choose(id)}>
              {id === outcome && <CheckIcon data-icon="inline-start" />}
              {label}
            </Button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button size="sm" onClick={toggle}>
            {running ? <PauseIcon data-icon="inline-start" /> : <PlayIcon data-icon="inline-start" />}
            {running ? "Pauza" : "Spusti"}
          </Button>
          <Button size="sm" variant="outline" disabled={finished} onClick={next}>
            Ďalší krok
            <ChevronRightIcon data-icon="inline-end" />
          </Button>
          <Button size="sm" variant="ghost" disabled={count === 0} onClick={reset}>
            <RotateCcwIcon data-icon="inline-start" />
            Od začiatku
          </Button>
          <p role="status" className="text-sm font-medium tabular-nums">
            {step ? `krok ${count}/${steps.length} · ${step.title}` : "Ešte nespustené"}
          </p>
        </div>
        <PromiseFlow outcome={outcome} count={count} />
        <Explain text={step?.explain ?? "Vyber, ako načítanie dopadne, a spusti ho alebo krokuj. V kóde sa podľa výberu zmení iba riadok s `resolve` alebo `reject`."} />
      </div>
    </section>
  )
}
