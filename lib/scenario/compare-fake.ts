/** Náhradný dokument s `<circle>` a `<canvas>` na overenie zobrazeného kódu mimo prehliadača. */

import { createRecorder } from "@/lib/canvas/context"

/** Prvok s atribútmi, štýlom, poslucháčmi a susedmi. */
export function fakeElement(attrs: Record<string, string>, siblings: unknown[]) {
  const listeners: string[] = []
  const element = {
    attrs,
    listeners,
    style: {} as Record<string, string>,
    parentNode: { style: {} as Record<string, string> },
    setAttribute: (name: string, value: unknown) => void (attrs[name] = String(value)),
    getAttribute: (name: string) => attrs[name] ?? null,
    addEventListener: (type: string) => void listeners.push(type),
    cloneNode: () => fakeElement({ ...attrs }, siblings),
    after: (next: unknown) => void siblings.push(next),
  }
  return element
}

/** Vykoná kód nad novým náhradným dokumentom a vráti, čo zmenil. */
export function runCompare(code: string, start: number) {
  const circles: unknown[] = []
  const circle = fakeElement({ cx: String(start) }, circles)
  circles.push(circle)
  const { recording, canvas } = createRecorder({ width: 200, height: 120 })
  const surface = Object.assign(fakeElement({}, []), { getContext: canvas.getContext })
  const document = {
    querySelector: (selector: string) => (selector === "circle" ? circle : surface),
  }
  new Function("document", "console", code)(document, { log: () => {} })
  const scale = /scale\((\d+)\)/.exec(surface.style.transform ?? "")
  return {
    x: Number(circle.attrs.cx),
    circles: circles.length,
    listeners: circle.listeners.length > 0 && surface.listeners.length > 0,
    zoom: scale ? Number(scale[1]) : 1,
    painted: recording.state.painted.length,
  }
}
