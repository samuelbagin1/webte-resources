import { useId } from "react"

import { cn } from "@/lib/utils"

import type { Arrow } from "./use-arrows"

/** SVG vrstva šípok nad diagramom; nová šípka je hrubšia a zosvetlí sa. */
export function ArrowLayer({ arrows }: { arrows: Arrow[] }) {
  const head = useId()
  return (
    <svg aria-hidden className="pointer-events-none absolute inset-0 size-full overflow-visible">
      <defs>
        <marker id={head} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" markerUnits="userSpaceOnUse" orient="auto">
          <path d="M0 0 8 4 0 8z" className="fill-foreground" />
        </marker>
      </defs>
      {arrows.map((arrow) => (
        <path
          key={`${arrow.key}-${arrow.fresh}`}
          data-arrow={arrow.key}
          data-fresh={arrow.fresh}
          d={arrow.path}
          fill="none"
          data-dashed={arrow.dashed || undefined}
          strokeDasharray={arrow.dashed ? "4 3" : undefined}
          markerEnd={`url(#${head})`}
          className={cn(
            "stroke-muted-foreground",
            arrow.fresh && "animate-in stroke-foreground stroke-[2.5] duration-300 fade-in motion-reduce:animate-none"
          )}
        />
      ))}
    </svg>
  )
}
