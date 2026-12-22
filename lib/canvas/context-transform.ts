/** Transformácie a zásobník stavu: menia sústavu pre ďalšie volania, nie hotové pixely. */

import type { Recording } from "./context"
import { multiply } from "./geometry"
import type { Matrix } from "./types"

/** `translate`, `rotate`, `scale`, `save` a `restore`. */
export function transformMethods({ state, target, calls }: Recording) {
  const transform = (name: string, by: Matrix) => {
    state.matrix = multiply(state.matrix, by)
    calls.push(name)
  }
  return {
    translate(x: number, y: number) {
      transform("translate", [1, 0, 0, 1, x, y])
      target?.translate(x, y)
    },
    rotate(angle: number) {
      const [cos, sin] = [Math.cos(angle), Math.sin(angle)]
      transform("rotate", [cos, sin, -sin, cos, 0, 0])
      target?.rotate(angle)
    },
    scale(x: number, y: number) {
      transform("scale", [x, 0, 0, y, 0, 0])
      target?.scale(x, y)
    },
    /** Ukladá štýly a transformáciu; aktuálnu cestu nie. */
    save() {
      state.stack.push({ style: { ...state.style }, matrix: state.matrix })
      target?.save()
      calls.push("save")
    },
    restore() {
      const saved = state.stack.pop()
      if (saved) Object.assign(state, saved)
      target?.restore()
      calls.push("restore")
    },
  }
}
