/** Vlastnosti štýlu záznamového kontextu. */

import type { Recording } from "./context"
import type { RecordedGradient } from "./context-paint"
import type { Style } from "./types"

const PROPERTIES = ["fillStyle", "strokeStyle", "lineWidth", "font", "textAlign", "textBaseline"] as const

function property({ state, target, calls }: Recording, name: keyof Style): PropertyDescriptor {
  return {
    enumerable: true,
    get: () => state.style[name],
    set(value: string | number | RecordedGradient) {
      const isGradient = typeof value === "object"
      state.style = { ...state.style, [name]: isGradient ? value.id : value }
      if (target) Reflect.set(target, name, isGradient ? value.real : value)
      calls.push(name)
    },
  }
}

/** Popisy vlastností pre `Object.defineProperties`. */
export function styleProperties(recording: Recording): PropertyDescriptorMap {
  return Object.fromEntries(PROPERTIES.map((name) => [name, property(recording, name)]))
}
