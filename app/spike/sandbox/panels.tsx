import type { ReactNode } from "react"

import type { Box, Change } from "@/lib/sandbox/protocol"

/** Výpis hodnôt v paneli s nadpisom. */
export function Panel({
  title,
  children,
}: {
  title: string
  children: ReactNode
}) {
  return (
    <section
      aria-live="polite"
      className="rounded-lg border border-border bg-card p-4 text-card-foreground"
    >
      <h2 className="mb-2 text-sm font-medium text-muted-foreground">
        {title}
      </h2>
      {children}
    </section>
  )
}

/** Zoznam zmien vypočítaných vlastností. */
export function ChangeList({ changes }: { changes: Change[] | null }) {
  if (changes === null)
    return <p className="text-muted-foreground">Zatiaľ nič.</p>
  return (
    <ul data-testid="changes" className="font-mono text-sm">
      {changes.map((c) => (
        <li key={`${c.selector}${c.prop}`}>
          {c.selector} {c.prop}: {c.before} → {c.after}
        </li>
      ))}
    </ul>
  )
}

/** Čísla box modelu prvého zhodného prvku. */
export function BoxNumbers({ box }: { box: Box | null }) {
  if (!box) return <p className="text-muted-foreground">Zatiaľ nič.</p>
  const s = (v: Box["padding"]) => `${v.top} ${v.right} ${v.bottom} ${v.left}`
  return (
    <ul data-testid="box" className="font-mono text-sm">
      <li>
        content: {box.content.w} × {box.content.h}
      </li>
      <li>padding: {s(box.padding)}</li>
      <li>border: {s(box.border)}</li>
      <li>margin: {s(box.margin)}</li>
      <li>
        rect: {box.rect.x}, {box.rect.y}, {box.rect.w} × {box.rect.h}
      </li>
    </ul>
  )
}
