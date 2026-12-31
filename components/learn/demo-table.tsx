import type { ReactNode } from "react"

/** Props tabuľky s ukážkami. */
export type DemoTableProps = {
  /** Prístupný názov oblasti s posunom. */
  label: string
  caption: string
  columns: readonly string[]
  /** Hodnota `data-slot` na testovanie. */
  slot: string
  children: ReactNode
}

/**
 * Tabuľka „kód, živá ukážka, vysvetlenie“; v úzkom priestore sa posúva do strany.
 * `relative` drží skryté texty pre čítačku vnútri posunu, inak by rozšírili stránku.
 */
export function DemoTable({
  label,
  caption,
  columns,
  slot,
  children,
}: DemoTableProps) {
  return (
    <div
      className="relative my-4 overflow-x-auto rounded-xl border"
      tabIndex={0}
      role="region"
      aria-label={label}
      data-slot={slot}
    >
      <table className="w-full border-collapse text-left text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead className="bg-muted">
          <tr>
            {columns.map((name) => (
              <th key={name} scope="col" className="px-3 py-2">
                {name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="[&_td]:px-3 [&_td]:py-3 [&>tr]:border-t [&>tr]:align-top">
          {children}
        </tbody>
      </table>
    </div>
  )
}
