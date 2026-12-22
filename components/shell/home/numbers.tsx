/** Počty z obsahu: veľké číslo a popis pod ním. */
export function Numbers({ items }: { items: [label: string, value: number][] }) {
  return (
    <dl className="mt-8 flex flex-wrap gap-x-8 gap-y-4">
      {items.map(([label, value]) => (
        <div key={label} className="flex flex-col-reverse gap-1">
          <dt className="font-mono text-xs text-muted-foreground">{label}</dt>
          <dd className="text-2xl font-semibold text-heading tabular-nums">{value}</dd>
        </div>
      ))}
    </dl>
  )
}
