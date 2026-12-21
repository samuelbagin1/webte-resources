"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"

import type { SandboxClient } from "@/lib/sandbox/client"
import type { CssScenario } from "@/lib/scenario/types"

export type { SandboxClient }

/** Čo dostane každý druh prekrytia od scény. */
export type OverlayContext = {
  client: SandboxClient
  ready: boolean
  generation?: number
  scenario: CssScenario
  /** Aktuálny krok (od 0). */
  step: number
  /** Kumulatívne CSS, ktoré je v náhľade (s úpravami používateľa). */
  css: string
  /** Výsledok kroku je skrytý (predpoveď), prekrytie sa nekreslí. */
  gated: boolean
  tailwind: boolean
  /** Nová hodnota znamená, že sa náhľad prekreslil. */
  refresh: unknown
}

/** Dve miesta, kam prekrytie kreslí. */
export type OverlayParts = {
  /** Nad náhľadom (iframe). */
  layer?: ReactNode
  /** Pod náhľadom, až za panelom zmien a vysvetlením. */
  details?: ReactNode
}

/** Props komponentu jedného druhu prekrytia. */
export type OverlayProps = {
  context: OverlayContext
  children: (parts: OverlayParts) => ReactNode
}

/**
 * Načíta z iframe dáta pre prekrytie po každom prekreslení náhľadu a znova pri
 * zmene veľkosti alebo posune. `load` sa číta až pri meraní, nie pri zmene
 * kroku, takže prekrytie neskočí na staré rozloženie počas zacielenia pred
 * zmenou. Kým nie je čo ukázať (alebo pri `gated`), vráti `null`.
 */
export function useOverlayData<T>(
  context: OverlayContext,
  load: (client: SandboxClient) => Promise<T>
): T | null {
  const { client, ready, generation, refresh, gated } = context
  const enabled = !gated
  const latest = useRef(load)
  useEffect(() => {
    latest.current = load
  })
  const [moved, setMoved] = useState(0)
  const [data, setData] = useState<T | null>(null)

  useEffect(() => {
    if (!ready || !enabled) return
    return client.on((e) => {
      if (e.type === "size" || e.type === "scroll") setMoved((n) => n + 1)
    })
  }, [client, ready, enabled])

  useEffect(() => {
    if (!ready || !enabled) return
    let alive = true
    latest
      .current(client)
      .then((next) => alive && setData(() => next))
      .catch(() => alive && setData(null))
    return () => {
      alive = false
    }
  }, [client, ready, generation, enabled, refresh, moved])

  return ready && enabled ? data : null
}
