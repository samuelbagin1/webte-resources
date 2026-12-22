"use client"

import { useSyncExternalStore } from "react"

import { CODE_TAB_KEY, isCodeTabId, resolveTab } from "@/lib/code/tabs"

const listeners = new Set<() => void>()
/** Záloha, keď je `localStorage` nedostupný (súkromný režim): platí do zatvorenia stránky. */
let memory: string | null = null

function subscribe(listener: () => void) {
  listeners.add(listener)
  window.addEventListener("storage", listener)
  return () => {
    listeners.delete(listener)
    window.removeEventListener("storage", listener)
  }
}

function read(): string | null {
  try {
    return window.localStorage.getItem(CODE_TAB_KEY) ?? memory
  } catch {
    return memory
  }
}

/** Zapamätá záložku kódu pre všetky panely na stránke. */
export function selectCodeTab(id: string) {
  if (!isCodeTabId(id)) return
  memory = id
  try {
    window.localStorage.setItem(CODE_TAB_KEY, id)
  } catch {
    // Bez úložiska ostane výber iba v pamäti stránky.
  }
  listeners.forEach((l) => l())
}

/**
 * Zvolená záložka kódu zapamätaná globálne v `localStorage`. Všetky panely na
 * stránke sa synchronizujú. Ak uložená záložka v danom paneli nie je, použije
 * sa prvá dostupná (uložená hodnota sa tým neprepíše).
 */
export function useCodeTab<T extends string>(
  available: readonly T[]
): [T | undefined, (id: string) => void] {
  const stored = useSyncExternalStore(subscribe, read, () => null)
  return [resolveTab(stored, available), selectCodeTab]
}
