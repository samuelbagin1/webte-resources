"use client"

import { useEffect, useState } from "react"

import { runSource } from "@/lib/async/run-source"
import { replaySource, type StorageScenario } from "@/lib/scenario/storage"
import { demoDiff, type DemoEntry, type DemoSnapshot } from "@/lib/storage/demo"

import { cleanStorage, DEMO_CHANGED, readStorage } from "./demo-storage"

/** Výsledok skutočného vykonania kroku. */
export type StorageRun = {
  index: number
  before: DemoSnapshot
  /** Riadky panelu zmien: rozdiel úložísk a výpisy kroku. */
  rows: string[]
  /** Časy expirácie cookies podľa názvu (ms od 1970). */
  expiresAt: Record<string, number>
  /** Cookies s expiráciou, ktoré po kroku existovali. */
  expiring: DemoEntry[]
  error?: string
}

/** Vyčistí kľúče scény a vykoná zobrazený kód od začiatku po krok `index`. */
function replay({ steps, own }: StorageScenario, index: number): StorageRun {
  cleanStorage(own.paths, own)
  let before = readStorage().snapshot
  let output: string[] = []
  let error: string | undefined
  try {
    runSource(replaySource(steps, index), {
      console: { log: (...args: unknown[]) => output.push(args.map(String).join(" ")) },
      __mark: () => {
        before = readStorage().snapshot
        output = []
      },
    })
  } catch (thrown) {
    error = String(thrown)
  }
  const after = readStorage()
  const step = steps[index]
  const expiresAt = Object.fromEntries(
    steps.slice(0, index + 1).flatMap((s) => (s.expires ? [[s.expires.name, Date.now() + s.expires.seconds * 1000]] : []))
  )
  const rows = [
    ...demoDiff(before, after.snapshot),
    ...(step.note ? [step.note] : []),
    ...output.map((text) => `konzola: ${text}`),
    ...(error ? [`chyba: ${error}`] : []),
  ]
  const expiring = after.snapshot.cookies.filter((entry) => entry.key in expiresAt)
  return { index, before, rows, expiresAt, expiring, error: error ?? after.error }
}

/** Skutočný beh aktuálneho kroku; `null`, kým sa nevykoná. */
export function useStorageRun(scenario: StorageScenario, index: number): StorageRun | null {
  const [run, setRun] = useState<StorageRun | null>(null)
  useEffect(() => {
    const id = window.setTimeout(() => {
      setRun(replay(scenario, index))
      // Živá snímka sa prečíta v tom istom vykreslení; inak by nová cookie z behu
      // chýbala v staršej snímke a riadok by blikol ako „odstránený“.
      window.dispatchEvent(new Event(DEMO_CHANGED))
    }, 0)
    return () => window.clearTimeout(id)
  }, [scenario, index])
  return run?.index === index ? run : null
}
