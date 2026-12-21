"use client"

import { useEffect, useMemo, useRef, useState } from "react"

import type { SandboxClient } from "@/lib/sandbox/client"
import { parseNthSelector, type NthSelector } from "@/lib/nth"
import { buildBadges, type NthBadge } from "@/lib/nth-badges"

/** Voľby `useNthOverlay`. */
export type NthOverlayOptions = {
  client: SandboxClient
  ready: boolean
  generation?: number
  /** Selektor kroku (napr. `tr:nth-last-child(-n+3) td`); bez `nth` pseudotriedy sa nič nezobrazí. */
  selector: string
  /** Zapnuté iba pre scény s `overlay: "nth"` a keď výsledok kroku nie je skrytý. */
  enabled: boolean
  /** Zmena hodnoty znamená, že sa náhľad prekreslil a treba znova zmerať (výsledok kroku). */
  refresh: unknown
}

/** Výsledok hooku. */
export type NthOverlayState = {
  spec: NthSelector | null
  badges: NthBadge[]
  count: number
}

const EMPTY: NthOverlayState = { spec: null, badges: [], count: 0 }

/**
 * Po každom prekreslení náhľadu opýta v iframe kandidátov a zhody
 * (`query`) a ich obdĺžniky (`measure`) a poskladá z nich odznaky poradia.
 * Selektor sa číta až pri meraní, nie pri zmene kroku, takže odznaky
 * neskočia na staré rozloženie počas zacielenia pred zmenou. Pri zmene
 * veľkosti iframe sa meria znova.
 */
export function useNthOverlay(options: NthOverlayOptions): NthOverlayState {
  const { client, ready, generation, enabled, refresh } = options
  const spec = useMemo(
    () => (enabled ? parseNthSelector(options.selector) : null),
    [enabled, options.selector]
  )
  const latest = useRef(spec)
  useEffect(() => {
    latest.current = spec
  })
  const [resized, setResized] = useState(0)
  const [state, setState] = useState<NthOverlayState>(EMPTY)

  useEffect(() => {
    if (!ready || !enabled) return
    return client.on((e) => {
      if (e.type === "size") setResized((n) => n + 1)
    })
  }, [client, ready, enabled])

  useEffect(() => {
    const now = latest.current
    if (!ready || !now) {
      setState(EMPTY)
      return
    }
    let alive = true
    Promise.all([
      client.query(now.candidates),
      client.query(now.matched),
      client.measure(now.candidates),
    ])
      .then(([all, hit, boxes]) => {
        if (!alive) return
        const { badges, count } = buildBadges(
          now,
          all.paths,
          new Set(hit.paths),
          boxes.map((b) => b.rect)
        )
        setState({ spec: now, badges, count })
      })
      .catch(() => alive && setState(EMPTY))
    return () => {
      alive = false
    }
  }, [client, ready, generation, enabled, refresh, resized])

  return spec ? state : EMPTY
}
