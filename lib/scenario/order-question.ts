import { STEP_ID } from "./validate"

/** Otázka s jedinečnými položkami a správnou permutáciou ich identifikátorov. */
export interface OrderQuestion {
  kind: "order-question"
  items: { id: string; label: string }[]
  answer: string[]
  explain: string
}

/** Skontroluje, že riešenie obsahuje každú pomenovanú položku práve raz. */
export function orderQuestion(input: Omit<OrderQuestion, "kind">): OrderQuestion {
  const ids = input.items.map(({ id }) => id)
  const validItems = input.items.every(({ id, label }) => STEP_ID.test(id) && label.trim())
  const validAnswer = input.answer.length === ids.length &&
    new Set(input.answer).size === ids.length && input.answer.every((id) => ids.includes(id))
  if (ids.length < 2 || new Set(ids).size !== ids.length || !validItems || !validAnswer || !input.explain.trim()) {
    throw new Error("Otázka na poradie potrebuje jedinečné položky, ich úplné poradie a vysvetlenie.")
  }
  return { kind: "order-question", ...input }
}
