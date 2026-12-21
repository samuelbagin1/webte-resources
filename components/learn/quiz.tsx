"use client"

import { useState } from "react"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"

import { ChoiceList } from "./choice-list"
import { InlineText } from "./inline-text"

/** Jedna otázka kvízu. */
export type QuizQuestion = {
  question: string
  options: readonly string[]
  /** Index správnej odpovede (od 0). */
  answer: number
  /** Krátke vysvetlenie po overení. */
  explain?: string
}

/** Props kvízu. */
export type QuizProps = {
  /** Stabilné id kvízu (kotva a prístupný názov). */
  id: string
  /** 3–5 otázok. */
  questions: readonly QuizQuestion[]
  title?: string
}

/** Skóre: počet správnych odpovedí z `answers` (`null` = nezodpovedané). */
export function quizScore(
  questions: readonly QuizQuestion[],
  answers: readonly (number | null)[]
): number {
  return questions.filter((q, i) => answers[i] === q.answer).length
}

function Result({
  score,
  total,
  onRetry,
}: {
  score: number
  total: number
  onRetry: () => void
}) {
  return (
    <Alert>
      <AlertTitle>
        Skóre: {score} z {total}
      </AlertTitle>
      <AlertDescription>
        <Button size="sm" variant="outline" onClick={onRetry}>
          Skúsiť znova
        </Button>
      </AlertDescription>
    </Alert>
  )
}

/**
 * Kvíz na konci lekcie: otázky z dát, každá sa overuje samostatne,
 * po poslednej sa zobrazí skóre a „Skúsiť znova“ všetko vynuluje.
 */
export function Quiz({ id, questions, title = "Over si sa" }: QuizProps) {
  const [answers, setAnswers] = useState<(number | null)[]>(() =>
    questions.map(() => null)
  )
  const [checked, setChecked] = useState<boolean[]>(() =>
    questions.map(() => false)
  )
  const done = checked.every(Boolean)
  const set = <T,>(list: T[], i: number, v: T) =>
    list.map((x, j) => (j === i ? v : x))

  return (
    <section
      id={`kviz-${id}`}
      aria-label={title}
      className="my-6 flex flex-col gap-4 rounded-xl border bg-card p-4"
    >
      <h3 className="text-base font-semibold">{title}</h3>
      {questions.map((q, i) => (
        <div key={i} className="flex flex-col gap-2">
          <p className="text-sm font-medium">
            {i + 1}. <InlineText text={q.question} />
          </p>
          <ChoiceList
            label={q.question}
            options={q.options}
            value={answers[i]}
            onChange={(v) => setAnswers((a) => set(a, i, v))}
            answer={q.answer}
            checked={checked[i]}
          />
          {checked[i] && q.explain && (
            <p className="text-sm text-muted-foreground">
              <InlineText text={q.explain} />
            </p>
          )}
          {!checked[i] && (
            <Button
              size="sm"
              className="w-fit"
              disabled={answers[i] === null}
              onClick={() => setChecked((c) => set(c, i, true))}
            >
              Skontrolovať
            </Button>
          )}
        </div>
      ))}
      {done && (
        <Result
          score={quizScore(questions, answers)}
          total={questions.length}
          onRetry={() => {
            setAnswers(questions.map(() => null))
            setChecked(questions.map(() => false))
          }}
        />
      )}
    </section>
  )
}
