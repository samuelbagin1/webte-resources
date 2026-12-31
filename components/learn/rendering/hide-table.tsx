import { HIDE_WAYS, type HideId } from "@/lib/css/hide-ways"
import { cn } from "@/lib/utils"

const COLUMNS = ["Vidno", "Drží miesto", "Klik a Tab", "Čítačka"]

type HideTableProps = {
  value: HideId
  onChange: (id: HideId) => void
}

/** Tabuľka spôsobov skrytia; zápis v prvom stĺpci je tlačidlo, ktoré ho zapne. */
export function HideTable({ value, onChange }: HideTableProps) {
  return (
    <div
      className="overflow-x-auto rounded-xl border"
      tabIndex={0}
      role="region"
      aria-label="Spôsoby skrytia"
    >
      <table className="w-full border-collapse text-left text-sm">
        <caption className="sr-only">
          Čo z prvku ostane pri jednotlivých spôsoboch skrytia
        </caption>
        <thead className="bg-muted text-xs">
          <tr>
            <th scope="col" className="px-2 py-2 @lg:px-3">
              Zápis
            </th>
            {COLUMNS.map((name) => (
              <th key={name} scope="col" className="px-0.5 py-2 @lg:px-2">
                {name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {HIDE_WAYS.map(({ id, label, facts }) => {
            const active = id === value
            return (
              <tr
                key={id}
                data-active={active}
                className={cn("border-t", active && "bg-primary/15")}
              >
                <th scope="row" className="p-1 font-normal">
                  <button
                    type="button"
                    aria-pressed={active}
                    onClick={() => onChange(id)}
                    className="min-h-9 w-full cursor-pointer rounded-md px-1 text-left font-mono text-[0.6875rem] whitespace-nowrap hover:bg-muted aria-pressed:bg-primary aria-pressed:text-primary-foreground @lg:px-2 @lg:text-xs"
                  >
                    {label}
                  </button>
                </th>
                {facts.map((yes, i) => (
                  <td key={COLUMNS[i]} className="px-0.5 @lg:px-2">
                    <span
                      className={cn("font-medium", !yes && "text-destructive")}
                    >
                      {yes ? "áno" : "nie"}
                    </span>
                  </td>
                ))}
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
