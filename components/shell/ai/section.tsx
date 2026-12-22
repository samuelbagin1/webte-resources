/** Sekcia stránky s nadpisom a textom. */
export function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex min-w-0 flex-col gap-3">
      <h2 className="text-xl font-semibold tracking-tight text-heading">{title}</h2>
      {children}
    </section>
  )
}

/** Odrážkový zoznam so spoločným štýlom. */
export function List({ children }: { children: React.ReactNode }) {
  return <ul className="list-['–'] space-y-2 pl-3 leading-7 wrap-anywhere [&>li]:pl-3">{children}</ul>
}

/** Krátky kód v texte. */
export function Inline({ children }: { children: React.ReactNode }) {
  return <code className="rounded bg-muted px-1 py-0.5 font-mono text-[0.9em] wrap-anywhere text-foreground">{children}</code>
}

/** Odkaz v texte. */
export function TextLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a href={href} className="text-primary underline underline-offset-4">
      {children}
    </a>
  )
}
