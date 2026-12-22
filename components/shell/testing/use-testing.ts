"use client"

import { useEffect, useSyncExternalStore } from "react"

import { TESTING_KEY, testingStore } from "@/lib/testing"

/** Zmena v inej karte sa prejaví aj tu. */
function subscribe(listener: () => void) {
  const stored = (event: StorageEvent) => {
    if (event.key === null || event.key === TESTING_KEY) testingStore.sync()
  }
  window.addEventListener("storage", stored)
  const unsubscribe = testingStore.subscribe(listener)
  return () => {
    window.removeEventListener("storage", stored)
    unsubscribe()
  }
}

/** Či je testovanie zapnuté; na serveri a pri hydratácii vždy áno. */
export function useTesting(): boolean {
  const on = useSyncExternalStore(subscribe, testingStore.enabled, () => true)
  // Voľbu mohla zmeniť iná karta, kým prepínač na stránke nebol.
  useEffect(() => testingStore.sync(), [])
  return on
}
