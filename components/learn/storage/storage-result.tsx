"use client"

import type { StorageStep } from "@/lib/scenario/storage"
import { emptySnapshot } from "@/lib/storage/demo"

import { ChangeLog } from "../change-log"
import { Explain } from "../explain"
import { Predict } from "../predict"
import { summaryRow } from "../summary-row"
import type { useReveal } from "../use-reveal"
import { StorageInspector } from "./storage-inspector"
import { useDemoSnapshot } from "./use-demo-snapshot"
import type { StorageRun } from "./use-storage-run"

type Props = { step: StorageStep; run: StorageRun | null; reveal: ReturnType<typeof useReveal> }

/** Sekundy do expirácie; odpočet obnovuje živá snímka. */
function remaining(run: StorageRun | null) {
  const now = Date.now()
  return Object.fromEntries(
    Object.entries(run?.expiresAt ?? {}).map(([name, at]) => [name, Math.max(0, Math.ceil((at - now) / 1000))])
  )
}

/** Predpoveď, živé úložiská, zmeny kroku a vysvetlenie. */
export function StorageResult({ step, run, reveal }: Props) {
  const live = useDemoSnapshot()
  return (
    <>
      {step.predict && (
        <Predict key={step.id} predict={step.predict} resolved={reveal.resolved} onResolve={reveal.resolve} />
      )}
      <StorageInspector
        snapshot={live?.snapshot ?? emptySnapshot()}
        previous={run?.before}
        expires={remaining(run)}
        expiring={run?.expiring}
        attempt={reveal.gated ? undefined : step.attempt}
      />
      {!reveal.gated && (
        <>
          <ChangeLog rows={(run?.rows ?? []).map(summaryRow)} pending={!run} />
          <Explain text={step.explain} />
        </>
      )}
    </>
  )
}
