"use client"

import { useCallback, useEffect, useSyncExternalStore } from "react"

import type { PageSwitch } from "@/lib/page-switch"

/** Stav voľby; na serveri a pri hydratácii je vždy zapnutá. Zmena v inej karte sa prejaví aj tu. */
export function usePageSwitch(store: PageSwitch): boolean {
  const subscribe = useCallback(
    (listener: () => void) => {
      const stored = (event: StorageEvent) => {
        if (event.key === null || event.key === store.key) store.sync()
      }
      window.addEventListener("storage", stored)
      const unsubscribe = store.subscribe(listener)
      return () => {
        window.removeEventListener("storage", stored)
        unsubscribe()
      }
    },
    [store]
  )
  const on = useSyncExternalStore(subscribe, store.enabled, () => true)
  // Voľbu mohla zmeniť iná karta, kým komponent na stránke nebol.
  useEffect(() => store.sync(), [store])
  return on
}
