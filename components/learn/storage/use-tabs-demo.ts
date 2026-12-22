"use client"

import { useEffect, useState } from "react"

import { DEMO_PREFIX, demoDiff } from "@/lib/storage/demo"

import { cleanStorage, readStorage } from "./demo-storage"
import { useDemoSnapshot } from "./use-demo-snapshot"

/** Kľúč zdieľaný medzi tabmi (`localStorage`). */
export const SHARED_KEY = `${DEMO_PREFIX}vzhlad`
/** Kľúč jedného tabu (`sessionStorage`). */
export const TAB_KEY = `${DEMO_PREFIX}karta`

const quote = (value: string | null) => (value === null ? "nič" : `"${value}"`)

/** Udalosti `storage` z iných tabov, iba pre kľúče ukážok. */
function useStorageEvents() {
  const [events, setEvents] = useState<string[]>([])
  useEffect(() => {
    const listen = (e: StorageEvent) => {
      if (!e.key?.startsWith(DEMO_PREFIX)) return
      setEvents((list) => [...list.slice(-4), `${e.key}: ${quote(e.oldValue)} → ${quote(e.newValue)}`])
    }
    window.addEventListener("storage", listen)
    return () => window.removeEventListener("storage", listen)
  }, [])
  return events
}

/** Zápisy tohto tabu, ich rozdiel v úložisku a udalosti z ostatných tabov. */
export function useTabsDemo(path: string) {
  const live = useDemoSnapshot()
  const events = useStorageEvents()
  const [rows, setRows] = useState<string[]>([])
  const [error, setError] = useState<string>()

  function act(write: () => void, note?: string) {
    const before = readStorage().snapshot
    try {
      write()
      setError(undefined)
    } catch (thrown) {
      setError(String(thrown))
    }
    setRows([...demoDiff(before, readStorage().snapshot), ...(note ? [note] : [])])
  }

  const toggle = () =>
    act(
      () => localStorage.setItem(SHARED_KEY, localStorage.getItem(SHARED_KEY) === "tmavy" ? "svetly" : "tmavy"),
      "udalosť storage dostanú iba ostatné taby"
    )
  const count = () =>
    act(() => sessionStorage.setItem(TAB_KEY, String(Number(sessionStorage.getItem(TAB_KEY)) + 1)))
  const clean = () => act(() => cleanStorage([path]))
  const value = (area: "local" | "session", key: string) => live?.snapshot[area].find((e) => e.key === key)?.value

  return {
    ready: live !== null,
    shared: value("local", SHARED_KEY),
    tab: value("session", TAB_KEY),
    events,
    rows,
    error: error ?? live?.error,
    toggle,
    count,
    clean,
  }
}
