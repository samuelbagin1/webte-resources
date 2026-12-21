"use client"

import { useEffect, useState, type RefObject } from "react"

import { toChangeRows, type ChangeRows } from "@/lib/diff/style-diff"
import type { PreviewOverride } from "@/lib/edit/override"

import { push } from "./css-scene-state"
import type { CssSceneOptions, Drawn } from "./use-css-scene"

type OverrideInput = {
  latest: RefObject<CssSceneOptions>
  /** Náhľad obsahuje úpravy. */
  dirtyRef: RefObject<boolean>
  /** Krok je v náhľade dokreslený, úpravy sa môžu aplikovať. */
  ready: boolean
  step: number
  drawn: Drawn
  override: PreviewOverride | null
}

/** Posledný výsledok úprav; `changes: null` znamená návrat na stav kroku. */
type Redrawn = { changes: ChangeRows | null; drawn: Drawn }

/**
 * Aplikuje úpravy nad hotovým krokom (bez zacielenia) a po ich zrušení vráti
 * náhľad do stavu kroku. Riadky počíta voči stavu kroku.
 */
export function useOverride(input: OverrideInput) {
  const { latest, dirtyRef, ready, step, drawn, override } = input
  const [redrawn, setRedrawn] = useState<Redrawn | null>(null)

  useEffect(() => {
    if (!ready) return
    const o = latest.current
    if (!override && !dirtyRef.current) return
    let alive = true
    dirtyRef.current = !!override
    push(o, step, override?.watch, override ?? undefined)
      .then((items) => {
        const rows =
          override && toChangeRows(items, { watch: override.watch })
        if (alive) setRedrawn({ changes: rows, drawn })
      })
      .catch(() => alive && setRedrawn({ changes: null, drawn }))
    return () => {
      alive = false
    }
  }, [ready, override, step, drawn, latest, dirtyRef])

  const same = redrawn?.drawn === drawn
  return {
    edited: override && same ? redrawn.changes : null,
    redrawn: same ? redrawn : null,
  }
}
