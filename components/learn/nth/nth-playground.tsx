"use client"

import { useId, useState } from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { formulaText, matchingIndices, parseFormula, type NthFormula } from "@/lib/nth"
import { describeFormula, KIND_TEXT } from "@/lib/nth-explain"
import { sampleRows, SAMPLE_TAGS, type PlaygroundKind } from "@/lib/nth-sample"

import { Explain } from "../explain"
import { NthCodeView } from "./nth-code-view"
import { NthSampleView } from "./nth-sample-view"

const KINDS: readonly PlaygroundKind[] = ["nth-child", "nth-of-type", "nth-last-child"]
const PRESETS = ["odd", "even", "3n", "n+3", "-n+3"] as const
const PARAGRAPHS = SAMPLE_TAGS.filter((tag) => tag === "p").length

/** Skupina tlačidiel s jednou zapnutou možnosťou. */
function Choice<T extends string>({ label, options, value, onChange, prefix = "" }: {
  label: string
  options: readonly T[]
  value: string
  onChange: (option: T) => void
  prefix?: string
}) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-1">
      {options.map((option) => (
        <Button
          key={option}
          type="button"
          size="sm"
          variant={option === value ? "default" : "outline"}
          aria-pressed={option === value}
          className="font-mono"
          onClick={() => onChange(option)}
        >
          {prefix}
          {option}
        </Button>
      ))}
    </div>
  )
}

/** Vzorec, poradia, ktoré z neho vyjdú, a čo to znamená. */
function Result({ source, formula, kind }: { source: string; formula: NthFormula; kind: PlaygroundKind }) {
  const count = kind === "nth-of-type" ? PARAGRAPHS : SAMPLE_TAGS.length
  const orders = matchingIndices(count, formula).join(", ")
  const plain = formulaText(formula)
  return (
    <div className="flex flex-col gap-3">
      <p data-testid="nth-orders" className="font-mono text-sm">
        {source === plain ? plain : `${source} = ${plain}`} → {orders || "žiadne"}
      </p>
      <Explain text={`${describeFormula(formula)}\n\n${KIND_TEXT[kind]}`} />
    </div>
  )
}

const compact = (text: string) => text.toLowerCase().replace(/\s+/g, "")

/** Vzorec z políčka; pri neplatnom zápise ukážka ostane pri poslednom platnom. */
function useFormula(initial: string) {
  const [text, setText] = useState(initial)
  const [source, setSource] = useState(initial)
  const change = (next: string) => {
    setText(next)
    if (parseFormula(next)) setSource(compact(next))
  }
  return { text, source, formula: parseFormula(source)!, invalid: !parseFormula(text), change }
}

/**
 * „Vyskúšaj nth-child“: vzorec `an+b` a voľba pseudotriedy vyfarbia skutočné
 * odseky medzi nadpismi `h4`. Pri každom prvku je dôvod, prečo vybraný je alebo
 * nie je, pod ukážkou celý HTML kód s CSS a s Tailwindom.
 */
export function NthPlayground() {
  const inputId = useId()
  const { text, source, formula, invalid, change } = useFormula("2n")
  const [kind, setKind] = useState<PlaygroundKind>("nth-child")
  const rows = sampleRows(kind, formula)
  return (
    <section
      aria-label="Vyskúšaj nth-child"
      data-user-input
      data-slot="nth-playground"
      className="@container my-6 flex flex-col gap-4 rounded-xl border bg-card p-4"
    >
      <div className="flex flex-wrap items-end gap-3">
        <div className="flex flex-col gap-1">
          <label htmlFor={inputId} className="text-xs text-muted-foreground">
            Vzorec
          </label>
          <Input
            id={inputId}
            value={text}
            onChange={(e) => change(e.target.value)}
            aria-invalid={invalid}
            aria-describedby={`${inputId}-help`}
            className="w-32 font-mono"
            spellCheck={false}
            autoComplete="off"
          />
        </div>
        <Choice label="Hotové vzorce" options={PRESETS} value={source} onChange={change} />
        <Choice label="Pseudotrieda" options={KINDS} value={kind} onChange={setKind} prefix=":" />
      </div>
      <p id={`${inputId}-help`} role="status" className={invalid ? "text-xs text-destructive" : "text-xs text-muted-foreground"}>
        {invalid
          ? "Neplatný vzorec, ukážka ostáva pri poslednom platnom. Skús napríklad 2n+1."
          : "Za n sa dosadí 0, 1, 2 a ďalej. Výsledok je poradie prvku."}
      </p>
      <div className="grid grid-cols-1 gap-4 @2xl:grid-cols-2">
        <NthSampleView rows={rows} kind={kind} selector={`p:${kind}(${source})`} />
        <Result source={source} formula={formula} kind={kind} />
      </div>
      <NthCodeView kind={kind} source={source} matched={rows.map((row) => row.matched)} />
    </section>
  )
}
