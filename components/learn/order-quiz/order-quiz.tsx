"use client"

import { createParts } from "@ui-sdk/react/primitive"
import { useId, useMemo, useState } from "react"

import { Button } from "@/components/ui/button"
import type { OrderQuestion } from "@/lib/scenario/order-question"

import { InlineText } from "../inline-text"
import { orderQuiz } from "./primitive"

const { Item, Root } = createParts(orderQuiz, { root: "div", item: "button" })

/** Kvíz s usporiadaním odpovedí podľa poradia vykonania. */
export function OrderQuiz({ items, answer, explain }: OrderQuestion) {
  const help = useId()
  const labels = useMemo(() => Object.fromEntries(items.map(({ id, label }) => [id, label])), [items])
  const initial = useMemo(() => items.map(({ id }) => id), [items])
  const [submitted, setSubmitted] = useState<string[]>()
  const render = ({ order, moving }: { order: string[]; moving: boolean }) => {
    const checked = submitted?.every((id, i) => order[i] === id)
    const correct = order.every((id, i) => answer[i] === id)
    return <>
      <ol role="list" aria-label="Poradie fáz" className="space-y-1">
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

  return <section aria-label="Kvíz o poradí udalosti" className="my-4 space-y-2 rounded-lg border p-3">
    <h3 className="font-medium">Usporiadaj fázy udalosti</h3>
    <p id={help} className="text-sm">Presuň fázy ťahaním alebo ich vyber medzerníkom, presuň šípkami a potvrď medzerníkom.</p>
    <Root labels={labels} order={initial} className="space-y-2">{render}</Root>
  </section>
}
