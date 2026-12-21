import { Badge } from "@/components/ui/badge"
import type { Landmark } from "@/lib/html/landmarks"

/** Zoznam orientačných bodov, aký ponúkne čítačka obrazovky. */
export function LandmarkList({ items }: { items: readonly Landmark[] }) {
  return (
    <section
      aria-label="Orientačné body pre čítačku"
      className="flex flex-col gap-2 rounded-xl border bg-card p-3 text-card-foreground"
    >
      <h3 className="text-xs font-medium text-muted-foreground">
        Orientačné body pre čítačku
      </h3>
      {items.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          Zoznam je prázdny: čítačka nemá kam preskočiť.
        </p>
      ) : (
        <ol className="flex flex-wrap gap-2">
          {items.map((l, i) => (
            <li key={`${l.role}-${i}`}>
              <Badge variant="outline" className="font-mono">
                {l.role} · &lt;{l.tag}&gt;
              </Badge>
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}
