import type { DomEventTrace } from "../../protocol"

function label(target: EventTarget | null) {
  if (target instanceof Element) return `<${target.localName}${target.id ? `#${target.id}` : ""}>`
  if (target instanceof Node) return target.nodeName
  return target === window ? "window" : "—"
}

/** Odčíta trasu a fázy, kým prehliadač distribuuje objekt udalosti. */
export function createEventTrace() {
  let previous: Event | undefined
  let trace: DomEventTrace | undefined
  return {
    record(event: Event) {
      const path = event.composedPath()
      if (previous !== event) {
        previous = event
        trace = {
          revision: (trace?.revision ?? 0) + 1, type: event.type, target: label(event.target),
          ...(event instanceof MouseEvent && { clientX: event.clientX }),
          ...(event instanceof KeyboardEvent && { key: event.key }),
          ...(event instanceof CustomEvent && { detail: String(event.detail) }),
          path: path.map(label), visits: [],
        }
      }
      trace?.visits.push({ phase: event.eventPhase, currentTarget: label(event.currentTarget), pathIndex: path.indexOf(event.currentTarget!) })
      return trace
    },
    snapshot() {
      return trace && { ...trace, visits: [...trace.visits] }
    },
  }
}
