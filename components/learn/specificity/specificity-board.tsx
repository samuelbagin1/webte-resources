"use client"

import { useState } from "react"

import { cascade, type CascadeRule } from "@/lib/css/cascade"

import { SpecificityCard } from "./specificity-card"

/** Props tabule špecificity (MDX: `<SpecificityBoard rules={…} property="color" reorderable />`). */
export type SpecificityBoardProps = {
  /** Vlastnosť, o ktorú sa súťaží, napr. `color`. */
  property: string
  /** Prvok, napr. `h1#header.title`. */
  element?: string
  /** Deklarácie v poradí, v akom sú v kóde; inline štýl má `inline: true`. */
  rules: readonly CascadeRule[]
  /** Tlačidlá na zmenu poradia v kóde (na ukážku „neskoršie vyhráva“). */
  reorderable?: boolean
}

/** Vymení pravidlo s jeho susedom; mimo rozsahu nič nezmení. */
function swap(order: readonly number[], at: number, by: -1 | 1): number[] {
  const next = [...order]
  const to = at + by
  if (to < 0 || to >= next.length) return next
  ;[next[at], next[to]] = [next[to], next[at]]
  return next
}

/**
 * `SpecificityBoard`: karty súťažiacich deklarácií od najsilnejšej, so skóre
 * (ID, trieda, prvok), víťazom a dôvodom. Porazené hodnoty sú prečiarknuté.
 */
export function SpecificityBoard({
  property,
  element,
  rules,
  reorderable,
}: SpecificityBoardProps) {
  const [moved, setMoved] = useState<number[] | null>(null)
  const order = moved?.length === rules.length ? moved : rules.map((_, i) => i)
  const current = order.map((i) => rules[i])
  const ranked = cascade(current)
  return (
    <section
      aria-label={`Porovnanie pravidiel pre ${property}`}
      className="flex flex-col gap-2 rounded-xl border bg-card p-3 text-card-foreground"
    >
      <h3 className="text-xs font-medium text-muted-foreground">
        Kto nastaví{" "}
        <code className="font-mono text-foreground">{property}</code>
        {element && (
          <>
            {" "}
            prvku <code className="font-mono text-foreground">{element}</code>
          </>
        )}
      </h3>
      <ol className="flex flex-col gap-2">
        {ranked.map((r) => (
          <SpecificityCard
            key={order[r.order - 1]}
            property={property}
            rule={r}
            count={rules.length}
            onMove={
              reorderable && !r.inline
                ? (by) => setMoved(swap(order, r.order - 1, by))
                : undefined
            }
          />
        ))}
      </ol>
      <p aria-live="polite" className="text-sm">
        {ranked[0] && (
          <>
            Výsledok:{" "}
            <code className="font-mono">
              {property}: {ranked[0].value}
            </code>{" "}
            z <code className="font-mono">{ranked[0].selector}</code>
          </>
        )}
      </p>
    </section>
  )
}
