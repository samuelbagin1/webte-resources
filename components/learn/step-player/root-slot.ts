import type { SlotFactory } from "@ui-sdk/core"

import type { createStepApi } from "./api"
import { bindStepKeys } from "./bind-keys"
import type { StepPlayerState } from "./types"

type Slot = SlotFactory<StepPlayerState, ReturnType<typeof createStepApi>>

/** Slot `root`: skupina s atribútmi prehrávania a klávesami na dokumente. */
export function rootSlot(slot: Slot) {
  return slot<object, Pick<StepPlayerState, "value" | "playing" | "direction">>(
    {
      role: "group",
      keys: { none: "Klávesy sa počúvajú na dokumente, pozri bind." },
      state: (s) => ({
        value: s.value,
        playing: s.playing,
        direction: s.direction,
      }),
      attrs: (s) => ({
        "data-playing": s.playing ? "" : undefined,
        "data-direction": s.direction,
      }),
      bind: (el, part) => bindStepKeys(el, part.api),
    }
  )
}
