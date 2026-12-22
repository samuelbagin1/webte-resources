"use client"

import { useMemo, useSyncExternalStore } from "react"

import { parseProgress, progressStore, type Progress } from "@/lib/progress"

function subscribe(listener: () => void) {
  const stop = progressStore.subscribe(listener)
  // Zmena z iného tabu.
  window.addEventListener("storage", listener)
  return () => {
    stop()
    window.removeEventListener("storage", listener)
  }
}

/** Aktuálny postup. Na serveri a pri hydratácii je prázdny, takže sa nelíšia. */
export function useProgress(): Progress {
  const raw = useSyncExternalStore(subscribe, progressStore.read, () => null)
  return useMemo(() => parseProgress(raw), [raw])
}
