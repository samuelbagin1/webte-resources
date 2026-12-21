"use client"

import { useId, useState } from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { formulaText, parseFormula, type NthFormula } from "@/lib/nth"
import {
  orderFor,
  sampleRows,
  SAMPLE_TAGS,
  type PlaygroundKind,
  type SampleRow,
} from "@/lib/nth-sample"
import { cn } from "@/lib/utils"

import { NthRuler } from "./nth-ruler"

const KINDS: readonly PlaygroundKind[] = [
  "nth-child",
  "nth-of-type",
  "nth-last-child",
]

function SampleTable({
  rows,
  kind,
}: {
  rows: readonly SampleRow[]
  kind: PlaygroundKind
}) {
  return (
    <table className="w-full max-w-md border-separate border-spacing-y-1 text-sm">
      <caption className="sr-only">Súrodenci a výsledok selektora</caption>
      <thead>
        <tr className="text-xs text-muted-foreground">
          <th scope="col" className="text-left font-normal">
            Prvok
          </th>
          <th scope="col" className="text-right font-normal">
            Poradie
          </th>
          <th scope="col" className="text-right font-normal">
            Výsledok
          </th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row, i) => (
          <tr
            key={i}
            aria-current={row.matched || undefined}
            className={cn(
              "transition-colors motion-reduce:transition-none",
              row.matched
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-muted-foreground"
            )}
          >
            <td className="rounded-l-md px-2 py-1 font-mono">{row.tag}</td>
            <td className="px-2 py-1 text-right font-mono tabular-nums">
              {orderFor(row, kind)}
            </td>
            <td className="rounded-r-md px-2 py-1 text-right">
              {row.matched ? "zhoda" : "—"}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

function KindButtons({
  kind,
  onChange,
}: {
  kind: PlaygroundKind
  onChange: (k: PlaygroundKind) => void
}) {
  return (
    <div
      role="group"
      aria-label="Pseudotrieda"
      className="flex flex-wrap gap-1"
    >
      {KINDS.map((k) => (
        <Button
          key={k}
          type="button"
          size="sm"
          variant={k === kind ? "default" : "outline"}
          aria-pressed={k === kind}
          onClick={() => onChange(k)}
        >
          :{k}
        </Button>
      ))}
    </div>
  )
}

/**
 * „nth ihrisko“: vzorec `an+b` a voľba `nth-child | nth-of-type | nth-last-child`
 * rozsvieti zhodné prvky v ukážke 8 súrodencov (`p` a `h4`). Selektor je `p:…`,
 * takže `nth-child` a `nth-of-type` sa líšia. Beží v prehliadači bez iframe;
 * neplatný vzorec nič nezvýrazní a ukáže chybu.
 */
export function NthPlayground() {
  const inputId = useId()
  const [text, setText] = useState("2n+1")
  const [kind, setKind] = useState<PlaygroundKind>("nth-child")
  const formula: NthFormula | null = parseFormula(text)
  const rows = formula ? sampleRows(kind, formula) : null
  return (
    <section
      aria-label="nth ihrisko"
      className="my-6 flex flex-col gap-3 rounded-xl border bg-card p-4"
    >
      <h3 className="text-base font-semibold">nth ihrisko</h3>
      <div className="flex flex-wrap items-end gap-3">
        <div className="flex flex-col gap-1">
          <label htmlFor={inputId} className="text-xs text-muted-foreground">
            Vzorec (<code className="font-mono">an+b</code>,{" "}
            <code className="font-mono">odd</code>,{" "}
            <code className="font-mono">even</code>)
          </label>
          <Input
            id={inputId}
            value={text}
            onChange={(e) => setText(e.target.value)}
            aria-invalid={!formula}
            className="w-40 font-mono"
            spellCheck={false}
            autoComplete="off"
          />
        </div>
        <KindButtons kind={kind} onChange={setKind} />
      </div>
      <p className="font-mono text-sm">
        p:{kind}({formula ? formulaText(formula) : text || "…"})
      </p>
      {rows && formula ? (
        <>
          <SampleTable rows={rows} kind={kind} />
          <NthRuler
            formula={formula}
            count={SAMPLE_TAGS.length}
            fromEnd={kind === "nth-last-child"}
            source={`:${kind}(${formulaText(formula)})`}
          />
        </>
      ) : (
        <p role="alert" className="text-sm text-destructive">
          Neplatný vzorec. Skús napríklad{" "}
          <code className="font-mono">2n+1</code>,{" "}
          <code className="font-mono">-n+3</code> alebo{" "}
          <code className="font-mono">even</code>.
        </p>
      )}
    </section>
  )
}
