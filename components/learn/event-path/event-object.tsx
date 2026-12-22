import type { DomEventTrace } from "@/lib/dom/types"

/** Karta hodnôt odčítaných v poslucháčovi vrátane celej cesty prehliadača. */
export function EventObject({ event }: { event: DomEventTrace }) {
  const values = {
    type: event.type, target: event.target, currentTarget: event.visits.at(-1)?.currentTarget,
    clientX: event.clientX, detail: event.detail, "composedPath()": event.path.join(" → "),
  }
  return (
    <section aria-label="Objekt udalosti" className="min-w-0 rounded-lg border p-2">
      <h3 className="text-sm font-medium">Objekt udalosti</h3>
      <dl className="text-xs">
        {Object.entries(values).filter(([, value]) => value !== undefined).map(([field, value]) => (
          <div className="flex flex-wrap gap-x-2 py-1 wrap-anywhere" key={field}>
            <dt><code>{field}</code></dt><dd className="min-w-0"><code>{value}</code></dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
