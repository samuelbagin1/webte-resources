const ENGINE = [
  { name: "Call Stack", note: "rozpracované volania funkcií" },
  { name: "Heap", note: "objekty, polia, funkcie" },
]

const RUNTIME = [
  { name: "Web APIs", note: "časovače, fetch, DOM, udalosti" },
  { name: "Fronty", note: "Microtask Queue a Task Queue" },
  { name: "Event loop", note: "vyberá, čo pôjde na stack" },
  { name: "Renderovanie", note: "štýly, rozloženie, pixely" },
]

function Part({ title, hint, items }: { title: string; hint: string; items: typeof ENGINE }) {
  return (
    <section aria-label={title} className="min-w-0 rounded-xl border-2 border-input p-2">
      <h3 className="font-semibold">{title}</h3>
      <p className="text-xs text-muted-foreground">{hint}</p>
      <ul className="mt-2 grid grid-cols-2 gap-1.5">
        {items.map((item) => (
          <li key={item.name} className="min-w-0 rounded-lg border bg-card p-2">
            <span className="block text-sm font-medium">{item.name}</span>
            <span className="text-xs text-muted-foreground">{item.note}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}

/** Čo patrí JavaScript enginu a čo dodáva prehliadač. */
export function RuntimeMap() {
  return (
    <div role="group" aria-label="Engine a runtime" className="my-4 grid min-w-0 gap-3 md:grid-cols-[1fr_2fr]">
      <Part title="JavaScript engine" hint="Vykonáva kód (V8, SpiderMonkey)." items={ENGINE} />
      <Part title="Prehliadač (runtime)" hint="Dodáva enginu všetko okolo." items={RUNTIME} />
    </div>
  )
}
