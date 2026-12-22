"use client"

import { useState } from "react"

import { Button } from "@/components/ui/button"
import { domTree } from "@/lib/css/dom-tree"
import type { Block } from "@/lib/html/builder"
import { compareTrees } from "@/lib/html/compare"
import type { Issue } from "@/lib/html/rules"

import { Wireframe } from "../html-scene/wireframe"
import { InlineText } from "../inline-text"

/** Výzva: cieľová štruktúra ako obrázok a kontrola, čím sa stavba líši. */
export function Challenge({
  target,
  blocks,
  issues,
}: {
  /** HTML cieľovej stránky. */
  target: string
  blocks: readonly Block[]
  issues: readonly Issue[]
}) {
  // Výsledok platí pre strom, ktorý sa kontroloval.
  const [checked, setChecked] = useState<readonly Block[] | null>(null)
  const tree = domTree(target)
  const errors = issues.filter((i) => i.level === "chyba").length
  const found = checked === blocks ? compareTrees(blocks, tree) : null
  return (
    <section
      aria-label="Výzva"
      className="flex flex-col gap-2 rounded-xl border p-3"
    >
      <h3 className="text-sm font-semibold">
        Výzva: postav rozloženie z nákresu
      </h3>
      <Wireframe tree={tree} label="Cieľové rozloženie" />
      <Button
        type="button"
        size="sm"
        className="w-fit"
        onClick={() => setChecked(blocks)}
      >
        Skontroluj
      </Button>
      <div role="status" className="text-sm">
        {found &&
          (found.length === 0 && errors === 0 ? (
            <p>Správne: štruktúra sa zhoduje s cieľom.</p>
          ) : (
            <ul className="list-disc pl-5">
              {found.map((line) => (
                <li key={line}>
                  <InlineText text={line} />
                </li>
              ))}
              {errors > 0 && <li>Plátno porušuje pravidlá vnárania.</li>}
            </ul>
          ))}
      </div>
    </section>
  )
}
