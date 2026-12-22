import { Button } from "@/components/ui/button"

/** Umožňuje prezrieť hranice tokenov v aktuálnom kroku parsera. */
export function DomParserControls({ tokens, position, change }: {
  tokens: readonly string[]
  position: number
  change: (position: number) => void
}) {
  return (
    <section aria-label="Tokeny HTML" className="flex flex-col gap-2 rounded-lg border p-2">
      <div className="flex flex-wrap gap-1">
        <Button size="sm" variant="outline" disabled={position === 0} onClick={() => change(position - 1)}>Predošlý token</Button>
        <Button size="sm" variant="outline" disabled={position === tokens.length} onClick={() => change(position + 1)}>Ďalší token</Button>
      </div>
      <p className="text-sm break-all" aria-live="polite">
        Token {position} z {tokens.length}{position > 0 && <> · <code>{JSON.stringify(tokens[position - 1])}</code></>}
      </p>
    </section>
  )
}
