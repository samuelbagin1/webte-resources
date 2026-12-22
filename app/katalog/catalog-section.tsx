import type { ReactNode } from "react"

/** Props sekcie katalógu: jeden vizualizér. */
export type CatalogSectionProps = {
  /** Kotva sekcie, napr. `change-log`. */
  id: string
  /** Názov komponentu, napr. `ChangeLog`. */
  name: string
  /** Jedna veta: čo vizualizér ukazuje. */
  purpose: string
  /** Kde je komponent v kóde. */
  source: string
  children: ReactNode
}

/** Props jedného stavu vizualizéra. */
export type CatalogStateProps = {
  /** Názov stavu, napr. „Prázdny stav“. */
  title: string
  /** Props, ktoré stav dostal (zobrazia sa ako kód). */
  props: unknown
  children: ReactNode
}

/** Vypíše props ako JSON; `Infinity` sa zachová ako text. */
function propsText(props: unknown): string {
  return JSON.stringify(
    props,
    (_key, value) => (value === Infinity ? "Infinity" : value),
    2
  )
}

/** Sekcia katalógu: názov, účel, umiestnenie v kóde a stavy vizualizéra. */
export function CatalogSection({
  id,
  name,
  purpose,
  source,
  children,
}: CatalogSectionProps) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-nadpis`}
      className="flex flex-col gap-4 border-t pt-6"
    >
      <div className="flex flex-col gap-1">
        <h2 id={`${id}-nadpis`} className="text-xl font-semibold">
          {name}
        </h2>
        <p className="text-sm text-muted-foreground">{purpose}</p>
        <p className="text-xs text-muted-foreground">
          Kód: <code className="font-mono">{source}</code>
        </p>
      </div>
      <div className="flex flex-col gap-6">{children}</div>
    </section>
  )
}

/** Jeden stav vizualizéra: popisok, vykreslený komponent a rozbaliteľné props. */
export function CatalogState({ title, props, children }: CatalogStateProps) {
  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm font-medium">{title}</p>
      {children}
      <details className="text-sm">
        <summary className="w-fit cursor-pointer py-0.5 text-muted-foreground">
          Props
        </summary>
        <pre
          tabIndex={0}
          className="mt-2 max-h-72 overflow-auto rounded-lg border bg-muted/40 p-3 font-mono text-xs"
        >
          <code>{propsText(props)}</code>
        </pre>
      </details>
    </div>
  )
}
