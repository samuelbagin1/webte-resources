"use client"

import { emptySnapshot, type DemoArea } from "@/lib/storage/demo"

import { StorageInspector } from "./storage-inspector"
import { useDemoSnapshot } from "./use-demo-snapshot"
import type { StorageRun } from "./use-storage-run"

type Props = { area: DemoArea; run: StorageRun | null }

/** Sekundy do expirácie; odpočet obnovuje živá snímka. */
function remaining(run: StorageRun | null) {
  const now = Date.now()
  return Object.fromEntries(
    Object.entries(run?.expiresAt ?? {}).map(([name, at]) => [name, Math.max(0, Math.ceil((at - now) / 1000))])
  )
}

/** Živé úložiská so zmenami kroku. */
export function StorageResult({ area, run }: Props) {
  const live = useDemoSnapshot()
  return (
    <StorageInspector
      areas={[area]}
      snapshot={live?.snapshot ?? emptySnapshot()}
      previous={run?.before}
      expires={remaining(run)}
      expiring={run?.expiring}
    />
  )
}
