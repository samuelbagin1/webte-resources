import { groupLog } from "@/lib/async/group-log"

/** Výpisy posledného behu; rovnaké za sebou spojí ako DevTools do jedného riadka s počtom. */
export function RunConsole({ lines }: { lines: readonly string[] }) {
  return (
    <section aria-label="Konzola" className="rounded-lg border bg-card p-3">
      <h3 className="text-xs font-medium text-muted-foreground">Konzola</h3>
      {/* Ukážky vypíšu najviac tri riadky, preto sa výška počas behu nemení. */}
      <div role="log" aria-label="Výpisy v konzole" className="mt-1 min-h-15 font-mono text-xs leading-5">
        {lines.length === 0 && <p className="text-muted-foreground">Zatiaľ bez výpisu.</p>}
        {groupLog(lines).map(({ text, count }, i) => (
          <p key={i}>{count > 1 ? `${text} (${count}×)` : text}</p>
        ))}
      </div>
    </section>
  )
}
