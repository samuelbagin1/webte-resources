import { cn } from "@/lib/utils"

import { PreviewLayer } from "../preview-layer"

/** Props obrysov zhôd nad náhľadom. */
export type SelectorMarksProps = {
  matches: readonly {
    path: string
    rect: { x: number; y: number; w: number; h: number }
  }[]
  selected: string | null
}

/** Obrys a číslo pri každej zhode; čísla sú rovnaké ako v strome `SelectorLens`. */
export function SelectorMarks({ matches, selected }: SelectorMarksProps) {
  return (
    <PreviewLayer>
      {matches.map(({ path, rect }, i) => (
        <div
          key={path}
          data-slot="selector-mark"
          style={{ left: rect.x, top: rect.y, width: rect.w, height: rect.h }}
          className={cn(
            "absolute animate-in border-amber-600 duration-150 fade-in motion-reduce:animate-none",
            path === selected
              ? "border-2 bg-amber-400/30"
              : "border border-dashed bg-amber-400/10"
          )}
        >
          <span className="absolute top-0 right-0 rounded-bl-sm bg-amber-700 px-1 font-mono text-[9px] leading-[11px] text-white tabular-nums">
            {i + 1}
          </span>
        </div>
      ))}
    </PreviewLayer>
  )
}
