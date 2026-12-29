import { Badge } from "@/components/ui/badge"
import { paramsOf, type CallLevel, type CallState } from "@/lib/scenario/trace-callbacks"
import { cn } from "@/lib/utils"

/** Props modelu a diagramu vnorených callbackov. */
export type CallbackProps = {
  state: CallState
  /** Stav pred krokom, voči nemu sa zvýraznia zmeny. */
  previous: CallState
}

function Variable({ name, value, isNew }: { name: string; value: string; isNew: boolean }) {
  return (
    <div data-variable={name} className={cn("flex min-w-0 items-baseline gap-1.5 rounded-md border px-2 py-0.5", isNew && "border-foreground bg-diff-added")}>
      <dt className="text-muted-foreground">{name} =</dt>
      <dd className="min-w-0 font-semibold wrap-anywhere">{value}</dd>
    </div>
  )
}

/** Úroveň a vnútri nej ďalšia, rovnako ako sú callbacky vnorené v kóde. */
function Level({ levels, previous, n }: { levels: CallLevel[]; previous: CallState; n: number }) {
  const level = levels[n]
  if (!level || level.status === "planned") return null
  const isNew = previous.levels[n]?.status !== level.status
  const done = level.status === "done"
  return (
    <div data-level={n + 1} data-status={level.status} className={cn("flex min-w-0 flex-col gap-1.5 rounded-lg border bg-card p-2", !done && "border-dashed", isNew && !done && "border-foreground")}>
      <div className="flex flex-wrap items-center justify-between gap-x-2">
        <p className="min-w-0 font-mono wrap-anywhere">
          {level.fn}(h = {level.arg}, hotovo = callback {n + 1})
        </p>
        <p className="font-semibold">{done ? "✓ callback prebehol" : "… callback čaká"}</p>
      </div>
      <dl className="flex flex-wrap gap-1.5 font-mono">
        {paramsOf(level).map((param) => (
          <Variable key={param.name} {...param} isNew={done && isNew} />
        ))}
      </dl>
      <Level levels={levels} previous={previous} n={n + 1} />
    </div>
  )
}

/** Hodnoty premenných po kroku; rámy sú vnorené ako callbacky v kóde. */
export function CallbackModel({ state, previous }: CallbackProps) {
  return (
    <section aria-label="Model callbackov" className="flex min-w-0 flex-col gap-1.5 rounded-xl border bg-muted/30 p-2 text-xs leading-5">
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="outline">model</Badge>
        <span className="text-muted-foreground">Premenné callbackov. Vnútorný callback vidí aj premenné vonkajších.</span>
      </div>
      <Level levels={state.levels} previous={previous} n={0} />
    </section>
  )
}
