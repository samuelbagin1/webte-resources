import { Button } from "@/components/ui/button"
import type { ChangeRow } from "@/lib/diff/style-diff"

import { rowText } from "../change-log"
import { Explain } from "../explain"
import { StepLog } from "../step-log"

/** Props bočného panelu DOM scény. */
export type DomReadingProps = {
  /** Riadky zmien; `undefined`, kým sa náhľad neodmeria. */
  rows?: readonly ChangeRow[]
  failed: boolean
  explain: string
  /** Riadky opisujú úpravu používateľa v náhľade, nie krok. */
  edited: boolean
  /** Návrat na pôvodný stav kroku bez úprav používateľa. */
  onReplay?: () => void
}

const LIMIT = 3

/** Zmeny kroku v DOM a vysvetlenie. */
export function DomReading({ rows, failed, explain, edited, onReplay }: DomReadingProps) {
  const visible = rows?.slice(0, LIMIT) ?? []
  return (
    <>
      {!failed && (
        <StepLog rows={visible} pending={!rows} edited={edited} more={Math.max((rows?.length ?? 0) - LIMIT, 0)}
          action={onReplay && <Button size="sm" variant="outline" onClick={onReplay}>Obnoviť krok</Button>} />
      )}
      <p aria-live="polite" className="sr-only">{visible.map(rowText).join(". ")}</p>
      <Explain text={explain} />
    </>
  )
}
