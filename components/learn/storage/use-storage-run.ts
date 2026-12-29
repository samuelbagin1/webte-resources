"use client"

import { useEffect, useState } from "react"

import { runSource } from "@/lib/async/run-source"
import { replaySource, type StorageScenario } from "@/lib/scenario/storage"
import type { TraceOutput } from "@/lib/scenario/trace"
import { AREA_NAMES, demoDiff, type DemoEntry, type DemoSnapshot } from "@/lib/storage/demo"

import { cleanStorage, DEMO_CHANGED, readStorage } from "./demo-storage"

/** Výsledok skutočného vykonania kroku. */
export type StorageRun = {
  index: number
  before: DemoSnapshot
  /** Riadky panelu zmien: rozdiel úložísk a výpisy kroku. */
  rows: string[]
  /** Výpisy od prvého kroku. */
  log: TraceOutput[]
  /** Koľko z nich pribudlo v tomto kroku. */
  added: number
  /** Časy expirácie cookies podľa názvu (ms od 1970). */
  expiresAt: Record<string, number>
  /** Cookies s expiráciou, ktoré po kroku existovali. */
  expiring: DemoEntry[]
  error?: string
}

/** Vyčistí kľúče ukážok a vykoná zobrazený kód od začiatku po krok `index`. */
function replay({ steps, paths, area }: StorageScenario, index: number): StorageRun {
  cleanStorage(paths)
  let before = readStorage().snapshot
  let current = 0
  const output: (TraceOutput & { step: number })[] = []
  let error: string | undefined
  try {
    runSource(replaySource(steps, index), {
      console: { log: (...args: unknown[]) => output.push({ step: current, line: steps[current].logLine ?? 0, text: args.map(String).join(" ") }) },
      __step: (n: number) => {
        current = n
        before = readStorage().snapshot
      },
    })
  } catch (thrown) {
    error = String(thrown)
  }
  const after = readStorage()
  const expiresAt = Object.fromEntries(
    steps.slice(0, index + 1).flatMap((s) => (s.expires ? [[s.expires.name, Date.now() + s.expires.seconds * 1000]] : []))
  )
  const added = output.filter((o) => o.step === index)
  const changes = demoDiff(before, after.snapshot)
  const rows = [
    ...(changes.length || error ? changes : [`${AREA_NAMES[area]}: bez zmeny, kód iba čítal`]),
    // Bez úvodzoviek, aby sa `null` nedalo zameniť s textom.
    ...added.map(({ text, line }) => `konzola: ${text} [Riadok ${line}]`),
    ...(error ? [`chyba: ${error}`] : []),
  ]
  const expiring = after.snapshot.cookies.filter((entry) => entry.key in expiresAt)
  return { index, before, rows, log: output, added: added.length, expiresAt, expiring, error: error ?? after.error }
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
