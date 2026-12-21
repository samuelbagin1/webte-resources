"use client"

import { useState } from "react"

import { Button } from "@/components/ui/button"
import {
  compareSpecificity,
  specificityOf,
  specificityText,
} from "@/lib/css/specificity"

/** Kolo hry: pravidlo A je v kóde pred pravidlom B, oba vyberajú ten istý prvok. */
export type WinsRound = { a: string; b: string }

/** Props hry „Ktoré vyhrá?“. */
export type WhichWinsProps = { rounds: readonly WinsRound[] }

type Side = "A" | "B"

/** Víťaz kola: vyššia špecificita, pri rovnosti neskoršie B. */
function judge({ a, b }: WinsRound): { winner: Side; why: string } {
  const x = specificityOf(a)
  const y = specificityOf(b)
  const scores = `A ${specificityText(x)}, B ${specificityText(y)}`
  const diff = compareSpecificity(x, y)
  if (diff === 0)
    return { winner: "B", why: `${scores}. Rovnosť, B je v kóde neskôr.` }
  return { winner: diff > 0 ? "A" : "B", why: `${scores}. Vyhráva vyššia.` }
}

/**
 * Hra „Ktoré vyhrá?“: v každom kole dve pravidlá a výber víťaza, po odpovedi
 * skóre oboch a na konci celkový výsledok.
 */
export function WhichWins({ rounds }: WhichWinsProps) {
  const [answers, setAnswers] = useState<Side[]>([])
  const [at, setAt] = useState(0)
  const round = rounds[at]
  const { winner, why } = judge(round)
  const answer = answers[at]
  const score = answers.filter((s, i) => s === judge(rounds[i]).winner).length
  const last = at === rounds.length - 1
  return (
    <section
      aria-label="Ktoré vyhrá?"
      className="my-4 flex flex-col gap-3 rounded-xl border bg-card p-3"
    >
      <p className="text-sm font-medium">
        Kolo {at + 1} z {rounds.length}: ktoré pravidlo nastaví farbu?
      </p>
      <div className="flex flex-col gap-2">
        {(["A", "B"] as const).map((side) => (
          <Button
            key={side}
            type="button"
            variant={answer === side ? "default" : "outline"}
            aria-pressed={answer === side}
            aria-disabled={!!answer || undefined}
            className="h-auto justify-start py-2 whitespace-normal"
            onClick={() => !answer && setAnswers([...answers, side])}
          >
            <span>{side}</span>
            <code className="font-mono break-all">
              {round[side === "A" ? "a" : "b"]} {"{ color: … }"}
            </code>
          </Button>
        ))}
      </div>
      <p aria-live="polite" className="text-sm">
        {answer &&
          `${answer === winner ? "Správne" : "Nesprávne"}, vyhrá ${winner}: ${why}`}
        {answer && last && ` Skóre: ${score} z ${rounds.length}.`}
      </p>
      {answer && (
        <Button
          type="button"
          size="sm"
          variant="secondary"
          className="self-start"
          onClick={() => {
            if (last) setAnswers([])
            setAt(last ? 0 : at + 1)
          }}
        >
          {last ? "Hrať znova" : "Ďalšie kolo"}
        </Button>
      )}
    </section>
  )
}
