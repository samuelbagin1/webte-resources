"use client"

import { useEffect, useState } from "react"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { QUIZ_DONE_EVENT } from "@/lib/progress"

import { ChoiceList } from "./choice-list"
import { focusAfterRender } from "./focus-after"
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
        <Button
          size="sm"
          variant="outline"
          onClick={(event) => {
            const quiz = event.currentTarget.closest("section")
            onRetry()
            focusAfterRender(() => quiz?.querySelector<HTMLElement>('[role="radio"]'))
          }}
        >
          Skúsiť znova
        </Button>
      </AlertDescription>
    </Alert>
  )
}

/** Kópia zoznamu s jednou nahradenou položkou. */
function set<T>(list: T[], i: number, v: T): T[] {
  return list.map((x, j) => (j === i ? v : x))
}

/** Ohlási dokončený kvíz; postup lekcie (`components/shell/progress`) túto udalosť počúva. */
function useReportDone(done: boolean) {
  useEffect(() => {
    if (done) window.dispatchEvent(new Event(QUIZ_DONE_EVENT))
  }, [done])
}

/** Jedna otázka s možnosťami; po overení drží fokus, lebo tlačidlo zmizne. */
function Question({
  number,
  question: q,
  value,
  checked,
  onChange,
  onCheck,
}: {
  number: number
  question: QuizQuestion
  value: number | null
  checked: boolean
  onChange: (value: number) => void
  onCheck: () => void
}) {
  return (
    <div tabIndex={-1} className="flex flex-col gap-2 rounded-lg outline-ring focus-visible:outline-2">
      <p className="text-sm font-medium">
        {number}. <InlineText text={q.question} />
      </p>
      <ChoiceList
        label={q.question}
        options={q.options}
        value={value}
        onChange={onChange}
        answer={q.answer}
        checked={checked}
      />
      {checked && q.explain && (
        <p className="text-sm text-muted-foreground">
          <InlineText text={q.explain} />
        </p>
      )}
      {!checked && (
        <Button
          size="sm"
          className="w-fit"
          disabled={value === null}
          onClick={(event) => {
            const item = event.currentTarget.parentElement
            onCheck()
            focusAfterRender(() => item)
          }}
        >
          Skontrolovať
        </Button>
      )}
    </div>
  )
}

/**
 * Kvíz na konci lekcie: otázky z dát, každá sa overuje samostatne,
 * po poslednej sa zobrazí skóre a „Skúsiť znova“ všetko vynuluje.
 */
export function Quiz({ id, questions, title = "Over sa" }: QuizProps) {
  const [answers, setAnswers] = useState<(number | null)[]>(() =>
    questions.map(() => null)
  )
  const [checked, setChecked] = useState<boolean[]>(() =>
    questions.map(() => false)
  )
  const done = checked.every(Boolean)
  useReportDone(done)

  return (
    <section
      id={`kviz-${id}`}
      data-slot="quiz"
      aria-label={title}
      className="my-6 flex flex-col gap-4 rounded-xl border bg-card p-4"
    >
      <h3 className="text-base font-semibold">{title}</h3>
      {questions.map((q, i) => (
        <Question
          key={i}
          number={i + 1}
          question={q}
          value={answers[i]}
          checked={checked[i]}
          onChange={(v) => setAnswers((a) => set(a, i, v))}
          onCheck={() => setChecked((c) => set(c, i, true))}
        />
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
