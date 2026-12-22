"use client"

import { useState } from "react"

import { Button } from "@/components/ui/button"
import type { Predict as PredictData } from "@/lib/scenario/types"

import { ChoiceList } from "./choice-list"
import { InlineText } from "./inline-text"

/** Props predpovede pred odhalením kroku. */
export type PredictProps = {
  predict: PredictData
  /**
   * Krok už bol odhalený (napr. pri návrate späť): otázka sa ukáže hneď
   * s odpoveďou a `onResolve` sa nevolá znova.
   */
  resolved?: boolean
  /** Volá sa po „Ukáž odpoveď“ aj po „Preskočiť“; rodič vtedy odhalí výsledok kroku. */
  onResolve: (outcome: { skipped: boolean; correct: boolean }) => void
}

/**
 * Predpoveď: otázka s možnosťami, „Ukáž odpoveď“ vyhodnotí tip a odhalí
 * výsledok kroku, „Preskočiť“ ho odhalí bez tipu. Samotné skrývanie
 * náhľadu a zmien rieši rodič (`Scene`) cez `onResolve`.
 */
export function Predict({ predict, resolved, onResolve }: PredictProps) {
  const [choice, setChoice] = useState<number | null>(null)
  const [checked, setChecked] = useState(false)
  const shown = checked || !!resolved
  const correct = choice === predict.answer

  function reveal() {
    setChecked(true)
    onResolve({ skipped: false, correct })
  }

  if (shown) {
    return (
      <Verdict predict={predict} choice={choice} correct={correct} />
    )
  }

  return (
    <section
      data-predict-open
      aria-label="Predpoveď"
      className="flex flex-col gap-3 rounded-xl border bg-card p-3"
    >
      <p className="text-sm font-medium">
        <InlineText text={predict.question} />
      </p>
      <ChoiceList
        label={predict.question}
        options={predict.options}
        value={choice}
        onChange={setChoice}
        answer={predict.answer}
        checked={false}
      />
      <div className="flex gap-2">
        <Button size="sm" disabled={choice === null} onClick={reveal}>
          Ukáž odpoveď
        </Button>
        <Button
          size="sm"
          variant="ghost"
          onClick={() => {
            setChecked(true)
            onResolve({ skipped: true, correct: false })
          }}
        >
          Preskočiť
        </Button>
      </div>
    </section>
  )
}

/** Vyhodnotená predpoveď v dvoch riadkoch, aby zmeny a vysvetlenie ostali na obrazovke. */
function Verdict({
  predict,
  choice,
  correct,
}: {
  predict: PredictData
  choice: number | null
  correct: boolean
}) {
  const wrong = choice !== null && !correct
  return (
    <section
      aria-label="Predpoveď"
      className="rounded-xl border bg-card px-3 py-2 text-sm"
    >
      <p className="text-muted-foreground">
        <InlineText text={predict.question} />
      </p>
      <p>
        <strong className={wrong ? "text-destructive" : undefined}>
          {choice === null ? "Odpoveď" : correct ? "Správne" : "Nesprávne"}
        </strong>
        {". "}
        <span>
          Správna odpoveď: <InlineText text={predict.options[predict.answer]} />
        </span>
        {wrong && (
          <>
            {" "}
            · Tvoj tip: <InlineText text={predict.options[choice]} />
          </>
        )}
      </p>
    </section>
  )
}
