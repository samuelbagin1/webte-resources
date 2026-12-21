import type { NthBadge } from "@/lib/nth-badges"
import { cn } from "@/lib/utils"

import { PreviewLayer } from "../preview-layer"

/** Props vrstvy odznakov nad náhľadom. */
export type NthBadgesProps = {
  badges: readonly NthBadge[]
}

/** Široké prvky (riadky) majú odznak v ľavom okraji, úzke (bunky) v hornom ľavom rohu. */
const ROW_MIN_WIDTH = 520
const SIZE = 14

function position({ rect }: NthBadge) {
  return rect.w > ROW_MIN_WIDTH
    ? {
        left: Math.max(2, rect.x - SIZE - 4),
        top: rect.y + (rect.h - SIZE) / 2,
      }
    : { left: rect.x + 1, top: rect.y - SIZE + 3 }
}

/**
 * Čísla poradia nad prvkami v náhľade. Vrstva je presne nad iframe
 * (súradnice sú vo viewporte iframe), nereaguje na myš a je skrytá pre
 * čítače (rovnaká informácia je v `NthRuler`). Zhody sú vyplnené,
 * ostatné stlmené (farby nezávisia od témy, lebo náhľad je vždy biely); zjavenie je len prechod priehľadnosti.
 */
export function NthBadges({ badges }: NthBadgesProps) {
  return (
    <PreviewLayer>
      {badges.map((b) => (
        <span
          key={b.path}
          style={position(b)}
          className={cn(
            "absolute flex size-3.5 items-center justify-center rounded-full border font-mono text-[9px] leading-none tabular-nums shadow-sm",
            "animate-in duration-150 fade-in motion-reduce:animate-none",
            b.matched
              ? "border-loblolly-900 bg-loblolly-900 text-loblolly-50"
              : "border-loblolly-300 bg-loblolly-50/90 text-loblolly-600"
          )}
        >
          {b.order}
        </span>
      ))}
    </PreviewLayer>
  )
}
