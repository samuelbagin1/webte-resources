import { ArrowDownIcon, XIcon } from "lucide-react"

import type { HolderPath as Path } from "@/lib/memory/leak-info"
import { cn } from "@/lib/utils"

/** Props cesty odkazov. */
export type HolderPathProps = {
  /** `null`: kód ešte nebežal. */
  path: Path | null
}

function Edge({ label, broken }: { label: string; broken: boolean }) {
  const Icon = broken ? XIcon : ArrowDownIcon
  return (
    <p data-broken={broken} className="flex items-center gap-1 pl-3 font-sans text-[0.6875rem] leading-4">
      <Icon aria-hidden className="size-3.5 shrink-0" />
      <span className={cn("min-w-0", broken && "font-semibold")}>
        {broken && <span className="sr-only">Cesta je prerušená: </span>}
        {label}
      </span>
    </p>
  )
}

/** Cesta od `window` k objektu: ktorá šípka ho drží alebo kde je prerušená. */
export function HolderPath({ path }: HolderPathProps) {
  return (
    <section aria-label="Čo drží objekt" className="rounded-xl border bg-muted/30 p-2">
      <h3 className="text-xs font-medium text-muted-foreground">Čo drží objekt</h3>
      {!path ? (
        <p className="text-xs">Kód ešte nebežal.</p>
      ) : (
        <>
          <ol className="mt-1 font-mono text-xs">
            {path.nodes.map((node, i) => {
              const cut = path.broken !== undefined && i > path.broken
              return (
                <li key={node}>
                  {i > 0 && <Edge label={path.edges[i - 1]} broken={path.broken === i - 1} />}
                  <span data-cut={cut} className={cn("inline-block max-w-full rounded-md border bg-card px-2 wrap-anywhere", cut && "border-dashed border-muted-foreground")}>
                    {node}
                  </span>
                </li>
              )
            })}
          </ol>
          <p className="mt-1 text-xs">{path.note}</p>
        </>
      )}
    </section>
  )
}
