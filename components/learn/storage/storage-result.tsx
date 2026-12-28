"use client"

import type { StorageStep } from "@/lib/scenario/storage"
import { emptySnapshot } from "@/lib/storage/demo"

import { StorageInspector } from "./storage-inspector"
import { useDemoSnapshot } from "./use-demo-snapshot"
import type { StorageRun } from "./use-storage-run"

type Props = { step: StorageStep; run: StorageRun | null }

/** Sekundy do expirácie; odpočet obnovuje živá snímka. */
function remaining(run: StorageRun | null) {
  const now = Date.now()
  return Object.fromEntries(
    Object.entries(run?.expiresAt ?? {}).map(([name, at]) => [name, Math.max(0, Math.ceil((at - now) / 1000))])
  )
}

/** Živé úložiská so zmenami kroku. */
export function StorageResult({ step, run }: Props) {
  const live = useDemoSnapshot()
  return (
    <StorageInspector
      snapshot={live?.snapshot ?? emptySnapshot()}
      previous={run?.before}
      expires={remaining(run)}
      expiring={run?.expiring}
      attempt={step.attempt}
    />
  )
}
