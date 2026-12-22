import { cn } from "@/lib/utils"
import {
  formulaText,
  matchesIndex,
  nthTable,
  orderOf,
  type NthFormula,
} from "@/lib/nth"

/** Props vizualizéra `NthRuler` (iba dáta, žiadny DOM ani sandbox). */
export type NthRulerProps = {
  /** Vzorec `an+b` pseudotriedy. */
  formula: NthFormula
  /** Počet súrodencov (riadkov alebo buniek). */
  count: number
  /** Počíta sa od konca (`:nth-last-child`, `:last-child`). */
  fromEnd?: boolean
  /** Pseudotrieda tak, ako je v kóde, napr. `:nth-last-child(-n+3)`. */
  source: string
}

const cell =
  "flex h-7 min-w-7 items-center justify-center rounded border px-1 font-mono text-xs tabular-nums"

/** Pás čísel 1..N v poradí na stránke; zhody sú vyplnené. Pri `fromEnd` ide číslovanie sprava doľava. */
function Strip({ formula, count, fromEnd }: Omit<NthRulerProps, "source">) {
  return (
    <ol
      aria-label={fromEnd ? "Poradie od konca" : "Poradie od začiatku"}
      className="flex flex-wrap gap-1"
    >
      {Array.from({ length: count }, (_, i) => {
        const order = orderOf(i + 1, count, !!fromEnd)
        const hit = matchesIndex(order, formula)
        return (
          <li
            key={i}
            aria-label={`${order}${hit ? ", zhoda" : ""}`}
            className={cn(
              cell,
              hit
                ? "border-primary bg-primary text-primary-foreground forced-color-adjust-none forced-colors:bg-[Highlight] forced-colors:text-[HighlightText]"
                : "bg-muted text-muted-foreground"
            )}
          >
            {order}
          </li>
        )
      })}
    </ol>
  )
}

/** Tabuľka `n → an+b`: hodnoty mimo `1..N` sú stlmené. */
function FormulaTable({
  formula,
  count,
}: Pick<NthRulerProps, "formula" | "count">) {
  const rows = nthTable(formula, count)
  return (
    <table className="border-separate border-spacing-x-1 text-xs">
      <caption className="sr-only">Hodnoty vzorca pre n = 0, 1, 2…</caption>
      <tbody>
        <tr>
          <th
            scope="row"
            className="pr-2 text-left font-normal text-muted-foreground"
          >
            n
          </th>
          {rows.map((r) => (
            <td key={r.n} className="text-center font-mono tabular-nums">
              {r.n}
            </td>
          ))}
        </tr>
        <tr>
          <th
            scope="row"
            className="pr-2 text-left font-mono font-normal text-muted-foreground"
          >
            {formulaText(formula)}
          </th>
          {rows.map((r) => (
            <td
              key={r.n}
              className={cn(
                "rounded border px-1.5 py-0.5 text-center font-mono tabular-nums",
                r.valid
                  ? "border-primary bg-primary/10 font-medium"
                  : "text-muted-foreground line-through"
              )}
            >
              {r.value}
            </td>
          ))}
        </tr>
      </tbody>
    </table>
  )
}

/**
 * `NthRuler`: pás poradí 1..N so zvýraznenými zhodami a tabuľka `n → an+b`
 * (`n = 0, 1, 2… → 2, 3, 4`). Pri `fromEnd` sa čísluje od konca. Stav je
 * odvodený z props, preto je bez pohybu a bez závislosti od `prefers-reduced-motion`.
 */
export function NthRuler({ formula, count, fromEnd, source }: NthRulerProps) {
  return (
    <section
      aria-label="Číslovanie súrodencov"
      className="flex flex-col gap-2 rounded-xl border bg-card p-3 text-card-foreground"
    >
      <h3 className="flex flex-wrap items-baseline gap-x-2 text-xs font-medium text-muted-foreground">
        <code className="font-mono text-foreground">{source}</code>
        <span>
          {fromEnd ? "čísluje sa od konca" : "čísluje sa od začiatku"}
        </span>
      </h3>
      <Strip formula={formula} count={count} fromEnd={fromEnd} />
      <FormulaTable formula={formula} count={count} />
    </section>
  )
}
