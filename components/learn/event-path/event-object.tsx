import type { DomEventTrace } from "@/lib/dom/types"

/** Karta hodnôt poslednej udalosti odčítaných v poslucháčovi. */
export function EventObject({ event }: { event?: DomEventTrace }) {
  const values = event && { type: event.type, target: event.target, key: event.key, clientX: event.clientX, detail: event.detail }
  return (
    <section aria-label="Objekt udalosti" className="min-w-0 rounded-lg border p-2">
      <h3 className="text-sm font-medium">Objekt udalosti</h3>
      {values ? (
        <dl className="text-xs">
          {Object.entries(values).filter(([, value]) => value !== undefined).map(([field, value]) => (
            <div className="flex flex-wrap gap-x-2 py-1 wrap-anywhere" key={field}>
              <dt><code>{field}</code></dt><dd className="min-w-0"><code>{value}</code></dd>
            </div>
          ))}
        </dl>
      ) : <p className="text-xs text-muted-foreground">Zatiaľ žiadna udalosť. Vyskúšaj to v náhľade.</p>}
    </section>
  )
}
