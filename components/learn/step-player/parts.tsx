"use client"

import {
  createParts,
  usePart,
  usePrimitive,
  type PartProps,
} from "@ui-sdk/react/primitive"
import { useMemo, type ReactNode } from "react"

import { stepPlayer, type StepPlayerOptions } from "./primitive"
import { StepContext, type StepMeta, type StepPlayerApi } from "./use-step"

const parts = createParts(stepPlayer, {
  root: "div",
  step: "button",
  prev: "button",
  next: "button",
  play: "button",
  resetButton: "button",
  status: "div",
})

/** Časti prehrávača bez vlastného vzhľadu: `Step`, `Prev`, `Next`, `Play`, `ResetButton`, `Status`. */
export const { Step, Prev, Next, Play, ResetButton, Status } = parts

/** Props koreňa: voľby primitivu, scéna, zoznam krokov a obsah. */
export type StepPlayerRootProps = Omit<StepPlayerOptions, "count"> & {
  scene: string
  steps: readonly StepMeta[]
  children?: ReactNode
} & Omit<PartProps<"div">, "defaultValue" | "children">

/**
 * Koreň prehrávača. Vytvorí primitive, počet krokov berie zo `steps` a deťom
 * poskytne kontext (`useStep`) s aktuálnym krokom a API.
 */
export function Root({
  scene,
  steps,
  value,
  defaultValue,
  onValueChange,
  autoplayMs,
  children,
  ...props
}: StepPlayerRootProps) {
  const handle = usePrimitive(stepPlayer, {
    value,
    defaultValue,
    onValueChange,
    autoplayMs,
    count: steps.length,
  })
  const api = handle.api
  const render = (state: {
    value: number
    playing: boolean
    direction: "forward" | "backward"
  }) => (
    <Provided scene={scene} steps={steps} state={state} api={api}>
      {children}
    </Provided>
  )
  return usePart(handle, "root", {}, { ...props, children: render }, "div")
}

function Provided({
  scene,
  steps,
  state,
  api,
  children,
}: {
  scene: string
  steps: readonly StepMeta[]
  state: { value: number; playing: boolean; direction: "forward" | "backward" }
  api: StepPlayerApi
  children: ReactNode
}) {
  const index = Math.min(Math.max(state.value, 0), steps.length - 1)
  const context = useMemo(
    () => ({
      scene,
      steps,
      index,
      count: steps.length,
      step: steps[index],
      direction: state.direction,
      playing: state.playing,
      api,
    }),
    [scene, steps, index, state.direction, state.playing, api]
  )
  return <StepContext.Provider value={context}>{children}</StepContext.Provider>
}
