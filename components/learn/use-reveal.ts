import { useState } from "react"

/** Ktoré predpovede sú v scéne odhalené; `gated` = výsledok kroku je skrytý. */
export function useReveal(index: number, predicted: boolean) {
  const [revealed, setRevealed] = useState<ReadonlySet<number>>(new Set())
  const resolved = revealed.has(index)
  return {
    resolved,
    gated: predicted && !resolved,
    resolve: () => setRevealed((s) => new Set(s).add(index)),
  }
}
