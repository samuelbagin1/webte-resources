import { elements } from "@ui-sdk/core"

import { clampIndex, isLast } from "@/lib/step/state"

import { createCursor, type StepContext } from "./cursor"
import { createPlayback } from "./playback"
import type { StepChangeReason, StepInfo, StepProps } from "./types"

/** API primitivu: pohyb po krokoch, prehrávanie a zoznam krokov pre agenta. */
export function createStepApi(context: StepContext) {
  const steps = () =>
    elements<StepProps>(context, "step").map((s) => ({
      id: s.key,
      index: s.props.index,
      title: s.props.title,
    }))
  const count = () => context.options().count ?? steps().length
  const cursor = createCursor(context, count)
  const { play, pause, toggle, restart } = createPlayback(context, cursor, count)

  const goTo = (
    target: number | string,
    event?: Event,
    reason: StepChangeReason = "imperative"
  ) => {
    const index =
      typeof target === "string"
        ? steps().find((s) => s.id === target)?.index
        : target
    if (index === undefined) return
    cursor.moveTo(index, reason, event)
    restart()
    if (isLast(clampIndex(index, count()), count())) pause()
  }

  const step =
    (by: number) =>
    (event?: Event, reason: StepChangeReason = "press") => {
      cursor.moveTo(cursor.current() + by, reason, event)
      restart()
    }

  return {
    steps: (): StepInfo[] =>
      steps().map((s) => ({ value: s.id, label: s.title })),
    count,
    goTo,
    next: step(1),
    prev: step(-1),
    reset: (event?: Event) => {
      pause()
      cursor.moveTo(0, "reset", event)
    },
    play,
    pause,
    toggle,
    /** Aktuálny krok ako id (pre agenta). */
    currentId: () => steps().find((s) => s.index === cursor.current())?.id,
  }
}
