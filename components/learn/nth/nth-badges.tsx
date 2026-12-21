import type { NthBadge } from "@/lib/nth-badges"
import { cn } from "@/lib/utils"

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
 * ostatné stlmené; zjavenie je len prechod priehľadnosti.
 */
export function NthBadges({ badges }: NthBadgesProps) {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 overflow-hidden rounded-lg"
    >
      {badges.map((b) => (
        <span
          key={b.path}
          style={position(b)}
          className={cn(
            "absolute flex size-3.5 items-center justify-center rounded-full border font-mono text-[9px] leading-none tabular-nums shadow-sm",
            "animate-in duration-150 fade-in motion-reduce:animate-none",
            b.matched
              ? "border-primary bg-primary text-primary-foreground"
              : "border-border bg-background/90 text-muted-foreground"
          )}
        >
          {b.order}
        </span>
      ))}
    </div>
  )
}
