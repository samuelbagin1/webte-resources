"use client"

import { createContext, useContext } from "react"

import type { PrimitiveHandle } from "@ui-sdk/react/primitive"

import type { stepPlayer } from "./primitive"

/** Krok scény: stabilné `id` (pre hash a agenta) a názov (pre tooltip a oznámenie). */
export type StepMeta = { id: string; title: string }

/** API primitivu (`next`, `prev`, `goTo`, `reset`, `play`, `pause`). */
export type StepPlayerApi = PrimitiveHandle<typeof stepPlayer>["api"]

/** Čo scéna vidí o prehrávači. */
export type StepContextValue = {
  /** Id scény (používa sa v hashi `#krok-<scena>-<n>`). */
  scene: string
  steps: readonly StepMeta[]
  /** 0-based index aktuálneho kroku. */
  index: number
  count: number
  /** Aktuálny krok. */
  step: StepMeta
  direction: "forward" | "backward"
  playing: boolean
  api: StepPlayerApi
}

/** Kontext, ktorý napĺňa `StepPlayer`. Scéna ho číta cez `useStep`. */
export const StepContext = createContext<StepContextValue | null>(null)

/** Aktuálny krok a ovládanie prehrávača pre deti scény. Mimo `StepPlayer` vyhodí chybu. */
export function useStep(): StepContextValue {
  const value = useContext(StepContext)
  if (!value)
    throw new Error("useStep sa smie volať iba vo vnútri <StepPlayer>.")
  return value
}
