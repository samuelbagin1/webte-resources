import { definePrimitive } from "@ui-sdk/core"

import { isFirst, isLast } from "@/lib/step/state"

import { createStepApi } from "./api"
import { rootSlot } from "./root-slot"
import type { StepPlayerOptions, StepPlayerState, StepProps } from "./types"

export type { StepChangeReason, StepInfo, StepPlayerOptions } from "./types"

const BUTTON = { role: "button", focus: "native" } as const

/** Primitive prehrávača krokov: index, prehrávanie, klávesy a agent. Vzor: Stepper. */
export const stepPlayer = definePrimitive({
  name: "step-player",
  options: {
    value: "number",
    defaultValue: "number",
    onValueChange: "callback",
    count: "number",
    autoplayMs: "number",
  },
  controlled: ["value"],
  state: (options: StepPlayerOptions): StepPlayerState => ({
    value: options.value ?? options.defaultValue ?? 0,
    count: options.count ?? 0,
    playing: false,
    direction: "forward",
  }),
  sync: (options) => ({
    ...(options.value === undefined ? {} : { value: options.value }),
    count: options.count ?? 0,
  }),
  api: createStepApi,
  slots: (slot) => ({
    root: rootSlot(slot),
    step: slot<StepProps>({
      ...BUTTON,
      props: { value: "string", index: "number", title: "string" },
      attrs: (s, part) => ({
        type: "button",
        "aria-current": s.value === part.props.index ? "step" : undefined,
        tabindex: s.value === part.props.index ? "0" : "-1",
        "data-current": s.value === part.props.index ? "" : undefined,
        "data-done": part.props.index < s.value ? "" : undefined,
      }),
      press: ({ api, props }, event) =>
        api.goTo(props.index, event, "item-press"),
    }),
    prev: slot({
      ...BUTTON,
      attrs: (s) => ({
        type: "button",
        "aria-disabled": isFirst(s.value) ? "true" : undefined,
      }),
      press: ({ api }, event) => api.prev(event),
    }),
    next: slot({
      ...BUTTON,
      attrs: (s) => ({
        type: "button",
        "aria-disabled":
          s.count > 0 && isLast(s.value, s.count) ? "true" : undefined,
      }),
      press: ({ api }, event) => api.next(event),
    }),
    play: slot({
      ...BUTTON,
      attrs: (s) => ({
        type: "button",
        "data-playing": s.playing ? "" : undefined,
      }),
      press: ({ api }) => api.toggle(),
    }),
    resetButton: slot({
      ...BUTTON,
      attrs: () => ({ type: "button" }),
      press: ({ api }, event) => api.reset(event),
    }),
    status: slot({
      role: "status",
      attrs: () => ({ "aria-atomic": "true" }),
    }),
  }),
  agent: {
    actions: ["next", "prev", "goTo", "reset", "play", "pause"],
    closed: true,
    items: (api) => api.steps(),
    current: (api) => api.currentId(),
  },
})
