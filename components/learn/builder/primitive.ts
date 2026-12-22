/**
 * Primitive plátna stavebnice: zoznamy blokov (jeden na kontajner a paleta)
 * presúvané cez `createTransfer`. Strom drží rodič; primitive hlási iba
 * dokončený presun.
 */

import {
  createTransfer,
  definePrimitive,
  type TransferDraft,
  type TransferLists,
  type TransferMessage,
} from "@ui-sdk/core"

import { moveMessage } from "@/lib/html/messages"

import { deepestFirst } from "./nested-lists"

/** Voľby plátna. */
export interface CanvasOptions {
  lists?: TransferLists
  /** Kontajnery v poradí dokumentu (šípky vľavo a vpravo). */
  order?: string[]
  accepts?: (key: string, list: string) => boolean
  /** Názov bloku alebo kontajnera pre čítač. */
  nameOf?: (key: string) => string
  onMove?: (key: string, list: string, index: number) => void
}

/** Stav plátna. */
export interface CanvasState {
  lists: TransferLists
  moving: TransferDraft | null
}

/** Primitive plátna stavebnice: presun blokov medzi zoznamami. */
export const builderCanvas = definePrimitive({
  name: "html-builder",
  options: {
    lists: "value",
    order: "value",
    accepts: "action",
    nameOf: "action",
    onMove: "callback",
  },
  controlled: ["lists"],
  state: (options: CanvasOptions): CanvasState => ({
    lists: options.lists ?? {},
    moving: null,
  }),
  sync: (options) =>
    options.lists === undefined ? {} : { lists: options.lists },
  api: (context) => {
    const transfer = createTransfer<CanvasState>(context, {
      key: "lists",
      draft: "moving",
      set: (_value, { key, to, index }) => {
        context.options().onMove?.(key, to, index)
        return true
      },
      order: () => context.options().order ?? [],
      accepts: (key, list) => context.options().accepts?.(key, list) ?? true,
      label: (key) => context.options().nameOf?.(key),
      listLabel: (list) => context.options().nameOf?.(list),
      message: (m: TransferMessage) => moveMessage(m),
    })
    return { transfer, bindList: deepestFirst(transfer.bindList) }
  },
  slots: (slot) => ({
    root: slot<object, { lists: TransferLists }>({
      state: (state, { api }) => ({ lists: api.transfer.lists(state) }),
    }),
    list: slot<{ value: string }>({
      props: { value: "string" },
      bind: (el, { api, key }) => api.bindList(el, key),
    }),
    handle: slot<{ value: string }>({
      role: "button",
      focus: "native",
      props: { value: "string" },
      attrs: (state, part) => ({
        type: "button",
        "data-moving": part.api.transfer.moving(state, part.key)
          ? ""
          : undefined,
        "data-dragging": part.api.transfer.dragging(state, part.key)
          ? ""
          : undefined,
        style: "touch-action:none;user-select:none",
      }),
      on: {
        keydown: (event, { api, key }) => {
          api.transfer.keydown(event, key)
        },
        pointerdown: (event, { api, key }) => {
          api.transfer.pointerdown(event, key)
        },
      },
      press: () => {},
      bind: (el, { api, key }) => api.transfer.bindItem(el, key),
    }),
    source: slot<{ value: string }>({
      role: "button",
      focus: "native",
      props: { value: "string" },
      attrs: () => ({
        type: "button",
        style: "touch-action:none;user-select:none",
      }),
      on: {
        pointerdown: (event, { api, key }) => {
          api.transfer.pointerdown(event, key)
        },
      },
      press: () => {},
      bind: (el, { api, key }) => api.transfer.bindItem(el, key),
    }),
  }),
})
