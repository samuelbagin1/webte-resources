"use client"

import { createParts } from "@ui-sdk/react/primitive"
import { useId, useMemo, useState } from "react"

import { Button } from "@/components/ui/button"
import type { OrderQuestion } from "@/lib/scenario/order-question"

import { InlineText } from "../inline-text"
import { orderQuiz } from "./primitive"

const { Item, Root } = createParts(orderQuiz, { root: "div", item: "button" })

/** Props kvízu o poradí; texty majú predvolené znenie pre fázy udalosti. */
export type OrderQuizProps = OrderQuestion & {
  title?: string
  /** Prístupný názov celého kvízu. */
  label?: string
  listLabel?: string
  help?: string
}

const DEFAULTS = {
  title: "Usporiadaj fázy udalosti",
  label: "Kvíz o poradí udalosti",
  listLabel: "Poradie fáz",
  help: "Presuň fázy ťahaním alebo ich vyber medzerníkom, presuň šípkami a potvrď medzerníkom.",
}

/** Kvíz s usporiadaním odpovedí podľa poradia vykonania. */
export function OrderQuiz(props: OrderQuizProps) {
  const { items, answer, explain } = props
  const { title, label, listLabel, help: instructions } = { ...DEFAULTS, ...props }
  const help = useId()
  const labels = useMemo(() => Object.fromEntries(items.map(({ id, label }) => [id, label])), [items])
  const initial = useMemo(() => items.map(({ id }) => id), [items])
  const [submitted, setSubmitted] = useState<string[]>()
  const render = ({ order, moving }: { order: string[]; moving: boolean }) => {
    const checked = submitted?.every((id, i) => order[i] === id)
    const correct = order.every((id, i) => answer[i] === id)
    return <>
      <ol role="list" aria-label={listLabel} className="space-y-1">
        {order.map((id) => <li key={id}>
          <Item value={id} aria-describedby={help}
            className="relative w-full cursor-grab rounded-md border border-input px-3 py-1.5 text-left text-sm aria-pressed:z-10 aria-pressed:bg-accent focus-visible:outline-2 focus-visible:outline-ring">
            <InlineText text={labels[id]} />
          </Item>
        </li>)}
      </ol>
      <Button type="button" size="sm" variant="outline" disabled={moving} onClick={() => setSubmitted([...order])}>Skontroluj poradie</Button>
      <p role="status" className="text-sm">{checked && (correct ? <><strong>Správne.</strong>{" "}<InlineText text={explain} /></> : "Skús poradie upraviť.")}</p>
    </>
  }

  return <section data-slot="quiz" aria-label={label} className="my-4 space-y-2 rounded-lg border p-3">
    <h3 className="font-medium">{title}</h3>
    <p id={help} className="text-sm">{instructions}</p>
    <Root labels={labels} defaultOrder={initial} className="space-y-2">{render}</Root>
  </section>
}
