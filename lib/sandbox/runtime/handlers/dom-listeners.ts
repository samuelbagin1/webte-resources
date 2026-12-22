type Callback = EventListenerOrEventListenerObject
type Options = boolean | AddEventListenerOptions | undefined
type Entry = { type: string; callback: Callback; capture: boolean; signal?: AbortSignal; wrapped: EventListener }

function captureOf(options: Options) {
  return typeof options === "boolean" ? options : Boolean(options?.capture)
}

/** Sleduje natívne registrácie podľa cieľa, typu, identity callbacku a capture. */
export function instrumentListeners(onCall: (event: Event) => void) {
  const proto = EventTarget.prototype
  const add = proto.addEventListener
  const remove = proto.removeEventListener
  const entries = new WeakMap<EventTarget, Entry[]>()

  function active(target: EventTarget) {
    const list = (entries.get(target) ?? []).filter(({ signal }) => !signal?.aborted)
    entries.set(target, list)
    return list
  }

  proto.addEventListener = function (type, callback, options) {
    if (!callback) return add.call(this, type, callback, options)
    const capture = captureOf(options)
    const settings = typeof options === "object" ? options : undefined
    const once = settings?.once
    const list = active(this)
    if (list.some((item) => item.type === type && item.callback === callback && item.capture === capture)) return
    const item: Entry = { type, callback, capture, signal: settings?.signal, wrapped: (event) => {
      if (once) entries.set(this, active(this).filter((entry) => entry !== item))
      onCall(event)
      if (typeof callback === "function") callback.call(this, event)
      else callback.handleEvent(event)
    } }
    add.call(this, type, item.wrapped, options)
    if (!item.signal?.aborted) list.push(item)
  }

  proto.removeEventListener = function (type, callback, options) {
    const capture = captureOf(options)
    const list = active(this)
    const index = list.findIndex((item) => item.type === type && item.callback === callback && item.capture === capture)
    if (index < 0) return remove.call(this, type, callback, options)
    remove.call(this, type, list[index].wrapped, options)
    list.splice(index, 1)
  }

  return {
    count: (target: EventTarget) => active(target).length,
    restore() {
      proto.addEventListener = add
      proto.removeEventListener = remove
    },
  }
}
