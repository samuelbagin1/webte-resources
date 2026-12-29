import type { FreezeResult, FreezeResults } from "@/lib/async/freeze-results"
import type { FreezeMode } from "@/lib/async/freeze-source"

/** Props porovnávacej tabuľky. */
export type FreezeTableProps = {
  modes: readonly { id: FreezeMode; label: string }[]
  results: FreezeResults
}

const ms = (value: number) => `${Math.round(value)} ms`

function cells(result?: FreezeResult): string[] {
  if (!result) return ["–", "–", "–"]
  const { frozen, duration, clicks, wait } = result
  if (duration === undefined) return ["meria sa", "meria sa", "meria sa"]
  // Nula: ukážka bola počas výpočtu mimo okna, snímky sa nemerali.
  return [frozen ? ms(frozen) : "nemerané", clicks ? ms(wait) : "bez kliku", ms(duration)]
}

/** Posledný výsledok každého spôsobu; riadky ostávajú aj po ďalšom spustení. */
export function FreezeTable({ modes, results }: FreezeTableProps) {
  return (
    <div className="overflow-x-auto rounded-lg border" tabIndex={0} role="region" aria-label="Porovnanie spôsobov">
      <table className="w-full border-collapse text-left text-xs">
        <caption className="caption-bottom border-t px-2 py-1.5 text-left text-muted-foreground">
          Pri 60 snímkach za sekundu je medzi snímkami bežne asi 17 ms.
        </caption>
        <thead className="bg-muted">
          <tr className="[&_th]:px-2 [&_th]:py-1.5 [&_th]:font-medium">
            <th scope="col">Spôsob</th>
            <th scope="col">Bez novej snímky najviac</th>
            <th scope="col">Klik čakal najviac</th>
            <th scope="col">Výpočet trval</th>
          </tr>
        </thead>
        <tbody className="[&_td]:px-2 [&_td]:py-1.5 [&_td]:font-mono [&_td]:tabular-nums [&_th]:px-2 [&_th]:font-medium [&_tr]:border-t">
          {modes.map(({ id, label }) => (
            <tr key={id} data-result={id}>
              <th scope="row">{label}</th>
              {cells(results[id]).map((text, i) => (
                <td key={i}>{text}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
