import type { DomLab, DomSnapshot } from "../../protocol"
import { createDomCommands } from "./dom-command"
import { createEventTrace } from "./dom-event-trace"
import { instrumentListeners } from "./dom-listeners"
import { readPrototype } from "./dom-prototype"

/** Viaže merania a interakcie na jedno prehratie DOM scény. */
export function createDomLab(mode: DomLab | undefined, refresh: () => void) {
  const trace = createEventTrace()
  const listeners = mode === "events" || mode === "event-object" ? instrumentListeners((event) => {
    trace.record(event)
    refresh()
  }) : undefined
  const commands = mode === "console" ? createDomCommands() : undefined
  let prototype: DomSnapshot["prototype"]
  const api = {
    listeners: (target: EventTarget) => listeners?.count(target) ?? 0,
    event: trace.snapshot,
    layers: () => prototype?.layers ?? [],
    prototype(node: Node, members: string[] = [], active: string[] = []) {
      prototype = readPrototype(node, members, active, (prototype?.revision ?? 0) + 1)
      refresh()
      return prototype.layers
    },
  }
  return {
    api, commands, count: listeners?.count, stop: listeners?.restore,
    data() {
      const event = trace.snapshot()
      return { ...(prototype && { prototype }), ...(event && { event }) }
    },
  }
}
