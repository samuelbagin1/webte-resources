/** Náhradný dokument s `<circle>` a `<canvas>` na overenie zobrazeného kódu mimo prehliadača. */

import { createRecorder } from "@/lib/canvas/context"

/** Prvok s atribútmi, štýlom a susedmi. */
export function fakeElement(attrs: Record<string, string>, siblings: unknown[]) {
  const element = {
    attrs,
    style: {} as Record<string, string>,
    parentNode: { style: {} as Record<string, string> },
    setAttribute: (name: string, value: unknown) => void (attrs[name] = String(value)),
    getAttribute: (name: string) => attrs[name] ?? null,
    cloneNode: () => fakeElement({ ...attrs }, siblings),
    after: (next: unknown) => void siblings.push(next),
  }
  return element
}

const scaleOf = (style: Record<string, string>) => Number(/scale\((\d+)\)/.exec(style.transform ?? "")?.[1] ?? 1)

/** Vykoná kód jednej strany; `querySelector` vždy vráti jej prvok. */
function run(code: string, element: unknown) {
  new Function("document", "console", code)({ querySelector: () => element }, { log: () => {} })
}

/** Vykoná oba kódy nad novými náhradnými prvkami a vráti, čo zmenili. */
export function runCompare(svgCode: string, canvasCode: string, start: number) {
  const circles: unknown[] = []
  const circle = fakeElement({ cx: String(start) }, circles)
  circles.push(circle)
  run(svgCode, circle)
  const { recording, canvas } = createRecorder({ width: 400, height: 240 })
  const surface = Object.assign(fakeElement({}, []), { getContext: canvas.getContext })
  run(canvasCode, surface)
  const zoom = scaleOf(circle.parentNode.style)
  return {
    x: Number(circle.attrs.cx),
    circles: circles.length,
    // Obe strany musia mať rovnakú mierku, inak krok neporovnáva to isté.
    zoom: zoom === scaleOf(surface.style) ? zoom : NaN,
    painted: recording.state.painted.length,
  }
}
