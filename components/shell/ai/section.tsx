/** Sekcia stránky s nadpisom a textom. */
export function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex min-w-0 flex-col gap-3">
      <h2 className="text-xl font-semibold text-foreground">{title}</h2>
      {children}
    </section>
  )
}

/** Odrážkový zoznam so spoločným štýlom. */
export function List({ children }: { children: React.ReactNode }) {
  return <ul className="list-disc space-y-1 pl-6 leading-7 wrap-anywhere">{children}</ul>
}

/** Krátky kód v texte. */
export function Inline({ children }: { children: React.ReactNode }) {
  return <code className="rounded bg-muted px-1 py-0.5 font-mono text-[0.9em] wrap-anywhere">{children}</code>
}

/** Odkaz v texte. */
export function TextLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a href={href} className="text-primary underline underline-offset-4">
      {children}
    </a>
  )
}
