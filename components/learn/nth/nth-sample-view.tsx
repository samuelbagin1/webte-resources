import { NTH_COLOR } from "@/lib/nth-code"
import { orderFor, type PlaygroundKind, type SampleRow } from "@/lib/nth-sample"
import { cn } from "@/lib/utils"

/** Prečo prvok je alebo nie je vybraný. */
function reason(row: SampleRow, kind: PlaygroundKind): string {
  if (row.matched) return "✓ vybraný"
  if (row.wrongTag) return "poradie sedí, ale nie je to p"
  if (row.tag !== "p" && kind === "nth-of-type") return "h4 má vlastné poradie"
  return "poradie nesedí"
}

/**
 * Živá ukážka: skutočné prvky `p` a `h4` vedľa seba v jednom rodičovi. Farbu
 * dáva pravidlo so selektorom z ukážky, takže výber robí prehliadač.
 */
export function NthSampleView({ rows, kind, selector }: { rows: readonly SampleRow[]; kind: PlaygroundKind; selector: string }) {
  return (
    <>
      <style>{`[data-nth-sample] > ${selector} { background-color: ${NTH_COLOR}; }`}</style>
      <div data-nth-sample className="flex flex-col gap-1 rounded-lg border bg-white p-3 text-sm text-black">
        {rows.map((row, i) => {
          const Tag = row.tag as "p" | "h4"
          return (
            <Tag
              key={i}
              role={row.tag === "h4" ? "presentation" : undefined}
              data-matched={row.matched || undefined}
              className="grid grid-cols-[2.5rem_1fr_auto] items-baseline gap-x-2 rounded px-2 py-1 text-black"
            >
              <code className="font-mono text-xs">{row.tag}</code>
              <span className={cn(row.tag === "h4" && "font-bold")}>{row.tag === "h4" ? "Nadpis" : "Odsek"}</span>
              <span className="text-right text-xs font-normal">
                <span className="font-mono">{orderFor(row, kind)}.</span> {reason(row, kind)}
              </span>
            </Tag>
          )
        })}
      </div>
    </>
  )
}
