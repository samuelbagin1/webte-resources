import { createChange, createReorder, definePrimitive, type ReorderDraft, type ReorderMessage } from "@ui-sdk/core"

/** `order` by bola riadená hodnota: bez potvrdenia od rodiča sa po sekunde vráti. */
type Options = { defaultOrder?: string[]; labels?: Record<string, string> }
type State = { order: string[]; draft: ReorderDraft | null }

function message({ type, label, position, total }: ReorderMessage) {
  const action = { grab: "Vybrané", move: "Presunuté", drop: "Umiestnené", cancel: "Presun zrušený" }
  return `${action[type]}: ${label}. Pozícia ${position} z ${total}.`
}

/** UI SDK primitive pre klávesnicové a myšové zmeny poradia odpovedí. */
export const orderQuiz = definePrimitive({
  name: "order-quiz",
  options: { defaultOrder: "value", labels: "value" },
  state: (options: Options): State => ({ order: options.defaultOrder ?? [], draft: null }),
  api: (context) => {
    const change = createChange(context)
    return { reorder: createReorder<State>(context, {
      slot: "item", key: "order", draft: "draft",
      set: (order, details) => change("order", order, details),
      label: (id) => context.options().labels?.[id],
      message,
    }) }
  },
  slots: (slot) => ({
    root: slot<object, { order: string[]; moving: boolean }>({
      state: (state, { api }) => ({ order: api.reorder.order(state), moving: !!state.draft?.keys.length }),
    }),
    item: slot<{ value: string }>({
      role: "button", focus: "native", props: { value: "string" },
      attrs: (state, { api, key }) => ({
        type: "button",
        "aria-pressed": String(api.reorder.moving(state, key)),
        style: "touch-action:none;user-select:none;translate:var(--drag-x, 0) var(--drag-y, 0)",
      }),
      on: {
        keydown: (event, { api, key }) => { api.reorder.keydown(event, key) },
        pointerdown: (event, { api, key }) => { api.reorder.pointerdown(event, key) },
      },
      bind: (el, { api, key, props }) => api.reorder.bind(el, { key, props }),
      press: () => {},
    }),
  }),
})
