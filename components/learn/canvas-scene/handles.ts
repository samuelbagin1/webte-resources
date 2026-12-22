import type { CanvasValues } from "@/lib/canvas/template"
import type { CanvasHandle } from "@/lib/scenario/canvas"

/** Úchyty scenára s aktuálnymi súradnicami pre `CanvasStage`. */
export function stageHandles(
  handles: CanvasHandle[],
  values: CanvasValues,
  set: (next: CanvasValues) => void
) {
  return handles.map(({ label, mark, x, y }) => ({
    key: `${x}-${y}`,
    label,
    mark,
    x: Number(values[x]),
    y: Number(values[y]),
    onMove: (nx: number, ny: number) => set({ [x]: nx, [y]: ny }),
  }))
}
