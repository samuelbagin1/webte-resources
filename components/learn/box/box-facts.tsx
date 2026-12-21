import {
  compareSizing,
  totalSize,
  verticalGaps,
  type BoxMetrics,
} from "@/lib/css/box-model"
import { cn } from "@/lib/utils"

/** Výpočet celkovej šírky a výšky vrátane toho, odkiaľ čísla sú. */
export function BoxTotals({ box }: { box: BoxMetrics }) {
  return (
    <div className="flex flex-col gap-1 text-xs">
      <dl className="grid grid-cols-[auto_1fr] gap-x-3">
        {(["w", "h"] as const).map((axis) => {
          const { parts, total } = totalSize(box, axis)
          return (
            <div key={axis} className="col-span-2 grid grid-cols-subgrid">
              <dt className="text-muted-foreground">
                {axis === "w" ? "celá šírka" : "celá výška"}
              </dt>
              <dd className="font-mono tabular-nums">
                {parts.join(" + ")} = <strong>{total} px</strong>
              </dd>
            </div>
          )
        })}
      </dl>
      <p className="text-muted-foreground">
        Poradie: border + padding + obsah + padding + border. Margin je mimo
        prvku.
      </p>
    </div>
  )
}

/** Tá istá šírka pri `content-box` a `border-box`. */
export function SizingCompare({ box }: { box: BoxMetrics }) {
  const { width, extra, rows } = compareSizing(box)
  return (
    <table className="w-full text-xs">
      <caption className="mb-1 text-left text-muted-foreground">
        <code className="font-mono">width: {width}px</code>, padding a border
        spolu {extra} px
      </caption>
      <thead>
        <tr className="text-muted-foreground">
          <th scope="col" className="text-left font-normal">
            box-sizing
          </th>
          <th scope="col" className="text-right font-normal">
            obsah
          </th>
          <th scope="col" className="text-right font-normal">
            celá šírka
          </th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr
            key={row.sizing}
            aria-current={row.active || undefined}
            className={cn(row.active && "bg-muted font-medium")}
          >
            <th scope="row" className="px-1 text-left font-[inherit] font-mono">
              {row.sizing}
              {row.active && <span className="font-sans"> (teraz)</span>}
            </th>
            <td className="px-1 text-right tabular-nums">{row.content} px</td>
            <td className="px-1 text-right tabular-nums">{row.total} px</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

/** Zvislé medzery medzi prvkami pod sebou a kolaps marginov. */
export function BoxGaps({ boxes }: { boxes: readonly BoxMetrics[] }) {
  const gaps = verticalGaps(boxes)
  if (gaps.length === 0) return null
  return (
    <ul className="flex flex-col gap-0.5 text-xs">
      {gaps.map((g) => (
        <li key={g.from}>
          Medzera medzi prvkom {g.from + 1} a {g.from + 2}:{" "}
          <strong className="font-mono">{g.gap} px</strong>
          {g.collapsed
            ? `. Marginy sa zlúčili: max(${g.bottom}, ${g.top}), nie ${g.bottom} + ${g.top}.`
            : ` (margin dole ${g.bottom}, margin hore ${g.top}).`}
        </li>
      ))}
    </ul>
  )
}
