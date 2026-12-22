import { Badge } from "@/components/ui/badge"
import { STATUS_TEXT, describeChain, type ChainLink, type ChainState, type LinkStatus } from "@/lib/scenario/trace-chain"
import { cn } from "@/lib/utils"

/** Props potrubia reťaze. */
export type ChainPipelineProps = {
  state: ChainState
  /** Stav pred krokom, voči nemu sa zvýraznia zmenené články. */
  previous: ChainState
}

const GLYPH: Record<LinkStatus, string> = { waiting: "…", done: "✓", failed: "✗", skipped: "↷" }

const STYLE: Record<LinkStatus, string> = {
  waiting: "border-dashed",
  done: "bg-card",
  failed: "border-destructive bg-diff-removed",
  skipped: "border-dashed bg-muted text-muted-foreground",
}

/** Hodnota, ktorú článok posiela ďalej; pri chybe je označená aj textom. */
function Token({ link }: { link: ChainLink }) {
  if (!link.output) return null
  const failed = link.status === "failed"
  return (
    <span
      data-token={failed ? "error" : "value"}
      className={cn(
        "min-w-0 animate-in rounded-full border px-2 font-mono font-semibold wrap-anywhere duration-300 fade-in slide-in-from-top-1 motion-reduce:animate-none",
        failed ? "border-destructive bg-diff-removed" : "border-foreground bg-diff-added"
      )}
    >
      {failed ? "✗ " : ""}↓ {link.output}
    </span>
  )
}

function Link({ link, changed }: { link: ChainLink; changed: boolean }) {
  return (
    <li data-link={link.id} data-status={link.status} style={{ marginLeft: `${(link.depth ?? 0) * 0.75}rem` }} className="min-w-0">
      <div
        className={cn(
          "flex min-w-0 flex-wrap items-center justify-between gap-x-2 rounded-lg border px-2 py-0.5",
          STYLE[link.status],
          changed && "border-2 border-foreground"
        )}
      >
        <span className="min-w-0 font-mono wrap-anywhere">{link.label}</span>
        <span className="font-semibold">
          <span aria-hidden>{GLYPH[link.status]} </span>
          {STATUS_TEXT[link.status]}
        </span>
        {(link.input || link.output) && (
          <span className="flex w-full min-w-0 flex-wrap items-center gap-1">
            {link.input && <span className="font-mono wrap-anywhere">dostal {link.input}</span>}
            <Token link={link} />
          </span>
        )}
      </div>
    </li>
  )
}

/** Články reťaze pod sebou; odsadenie ukazuje hĺbku vnorenia. */
export function ChainPipeline({ state, previous }: ChainPipelineProps) {
  const before = new Map(previous.links.map((l) => [l.id, JSON.stringify(l)]))
  return (
    <section aria-label="Model reťaze" className="flex min-w-0 flex-col gap-1.5 rounded-xl border bg-muted/30 p-2">
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="outline">model</Badge>
        <span className="text-xs text-muted-foreground">Šípka ↓ je hodnota pre ďalší článok.</span>
      </div>
      {state.links.length === 0 && <p className="text-xs text-muted-foreground">Zatiaľ žiadny článok.</p>}
      <ol aria-hidden className="flex flex-col gap-1 text-xs leading-5">
        {state.links.map((link) => (
          <Link key={link.id} link={link} changed={before.get(link.id) !== JSON.stringify(link)} />
        ))}
      </ol>
      <ul className="sr-only">
        {describeChain(state).map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
    </section>
  )
}
