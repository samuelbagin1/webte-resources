import { Badge } from "@/components/ui/badge"
import { scopeName, scopeValue } from "@/lib/diff/trace-diff"
import { describeScopes, type ScopeBox, type ScopeState, type ScopeValue } from "@/lib/scenario/trace-scope"
import { cn } from "@/lib/utils"

/** Props diagramu scope. */
export type ScopeDiagramProps = {
  state: ScopeState
  /** Stav pred krokom, voči nemu sa zvýraznia zmeny. */
  previous: ScopeState
}

function Variable({ name, value, changed, found }: { name: string; value: ScopeValue; changed: boolean; found: boolean }) {
  const tdz = value === "TDZ"
  return (
    <li
      data-var={name}
      data-changed={changed}
      data-found={found}
      className={cn(
        "rounded-md border bg-card px-1.5 py-0.5 wrap-anywhere",
        changed && "bg-diff-changed",
        tdz && "border-2 border-dashed border-destructive bg-diff-removed",
        found && "border-2 border-foreground bg-diff-added"
      )}
    >
      {changed && <span aria-hidden>~ </span>}
      {name}: <strong>{tdz ? "⊘ TDZ (neinicializovaná)" : scopeValue(value)}</strong>
      {found && <span className="font-sans font-semibold"> ✓ nájdené</span>}
    </li>
  )
}

/** Poradie oblasti v hľadaní: 1 je miesto použitia, ďalšie čísla smerom von. */
function Visit({ state, scope }: { state: ScopeState; scope: ScopeBox }) {
  const at = state.lookup?.path.indexOf(scope.id) ?? -1
  if (at < 0) return null
  const last = at === state.lookup!.path.length - 1
  const result = state.lookup!.missing ? "nie je ani tu" : "tu je"
  return (
    <span
      data-visit={at + 1}
      style={{ animationDelay: `${at * 250}ms` }}
      className="animate-in rounded-full bg-primary px-1.5 font-sans font-semibold text-primary-foreground fill-mode-both fade-in motion-reduce:animate-none"
    >
      {at + 1}. {last ? result : "nie je, ide von"}
    </span>
  )
}

function Box({ state, previous, scope }: ScopeDiagramProps & { scope: ScopeBox }) {
  const before = previous.scopes.find((s) => s.id === scope.id)
  const children = state.scopes.filter((s) => s.parent === scope.id)
  const { lookup } = state
  const foundIn = lookup && !lookup.missing ? lookup.path.at(-1) : undefined
  return (
    <div
      data-scope={scope.id}
      className={cn(
        "flex min-w-0 flex-1 basis-32 flex-col gap-1 rounded-lg border p-1.5",
        scope.keptBy && "border-2 border-foreground",
        !before && "animate-in bg-diff-added/40 duration-300 fade-in motion-reduce:animate-none"
      )}
    >
      <p className="flex flex-wrap items-center gap-1.5 font-semibold">
        {scopeName(scope)}
        <Visit state={state} scope={scope} />
      </p>
      {scope.keptBy && <p className="font-sans text-muted-foreground">Drží ho: {scope.keptBy}</p>}
      <ul className="flex flex-wrap gap-1">
        {Object.entries(scope.vars).map(([name, value]) => (
          <Variable
            key={name}
            name={name}
            value={value}
            changed={!!before && JSON.stringify(before.vars[name]) !== JSON.stringify(value)}
            found={foundIn === scope.id && lookup!.name === name}
          />
        ))}
      </ul>
      {children.length > 0 && (
        <div className="flex flex-wrap items-start gap-1.5">
          {children.map((child) => (
            <Box key={child.id} state={state} previous={previous} scope={child} />
          ))}
        </div>
      )}
    </div>
  )
}

/** Model scope: oblasti vnorené podľa zápisu v kóde, hľadanie mena ide zvnútra von. */
export function ScopeDiagram({ state, previous }: ScopeDiagramProps) {
  return (
    <section aria-label="Model scope" className="flex min-w-0 flex-col gap-2 rounded-xl border bg-muted/30 p-2">
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="outline">model</Badge>
        <span className="text-xs text-muted-foreground">Vnorený rám je scope zapísaný vo vnútri.</span>
      </div>
      <div aria-hidden className="font-mono text-xs leading-5">
        {state.scopes
          .filter((s) => !s.parent)
          .map((scope) => (
            <Box key={scope.id} state={state} previous={previous} scope={scope} />
          ))}
      </div>
      <ul className="sr-only">
        {describeScopes(state).map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
    </section>
  )
}
