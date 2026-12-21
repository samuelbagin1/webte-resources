import { createChange, type PrimitiveContext } from "@ui-sdk/core"

import { clampIndex } from "@/lib/step/state"

import type {
  StepChangeReason,
  StepPlayerOptions,
  StepPlayerState,
} from "./types"

/** Kontext primitivu `stepPlayer`. */
export type StepContext = PrimitiveContext<
  StepPlayerOptions,
  StepPlayerState,
  string
>

/**
 * Aktuálny index a posun na iný krok cez `change` (volá `onValueChange`).
 * Riadená hodnota sa v store zmení až po renderi rodiča, preto si kurzor
 * pamätá posledný požadovaný krok, kým rodič nepošle novú hodnotu.
 */
export function createCursor(context: StepContext, count: () => number) {
  const change = createChange(context)
  let requested: number | undefined
  context.onOptions(() => {
    requested = undefined
  })

  const current = () => requested ?? context.store.get().value

  const moveTo = (index: number, reason: StepChangeReason, event?: Event) => {
    const target = clampIndex(index, count())
    const from = current()
    if (target === from) return
    context.store.set({ direction: target > from ? "forward" : "backward" })
    requested = target
    change("value", target, { reason, event })
  }

  return { current, moveTo }
}
