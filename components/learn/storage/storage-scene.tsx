"use client"

import { useState } from "react"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import type { StorageScenario } from "@/lib/scenario/storage"

import { CodePanel } from "../code-panel/code-panel"
import { Explain } from "../explain"
import { SceneLayout } from "../scene-layout"
import { ShortcutsHelp } from "../shortcuts-help"
import { StepLog } from "../step-log"
import { StepPlayer } from "../step-player/step-player"
import { useStep } from "../step-player/use-step"
import { summaryRow } from "../summary-row"
import { cleanStorage } from "./demo-storage"
import { StorageResult } from "./storage-result"
import { useStorageRun } from "./use-storage-run"

/** Props scény nad skutočným úložiskom. */
export type StorageSceneProps = {
  id: string
  title: string
  /** Scenár zo `storageScenario`. */
  scenario: StorageScenario
}

function Body({ scenario, title }: Omit<StorageSceneProps, "id">) {
  const { index } = useStep()
  const step = scenario.steps[index]
  const run = useStorageRun(scenario, index)
  const [cleaned, setCleaned] = useState<number | null>(null)
  return (
    <>
      <SceneLayout
        code={<CodePanel label={`Kód: ${title}`} tabs={[{ id: "js", code: scenario.code, copy: scenario.source }]} />}
        result={
          <div className="flex min-w-0 flex-col gap-2">
            <StorageResult step={step} run={run} />
            {run?.error && (
              <Alert variant="destructive">
                <AlertTitle>Úložisko nie je dostupné alebo je plné</AlertTitle>
                <AlertDescription>{run.error}</AlertDescription>
              </Alert>
            )}
            <div className="flex flex-wrap items-center gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  cleanStorage(scenario.own.paths)
                  setCleaned(index)
                }}
              >
                Vyčistiť demo
              </Button>
              <p role="status" className="text-xs text-muted-foreground">
                {cleaned === index ? "Záznamy s predponou webte-demo: sú zmazané." : "Maže iba záznamy s predponou webte-demo:."}
              </p>
            </div>
          </div>
        }
        aside={
          <>
            <StepLog rows={(run?.rows ?? []).map(summaryRow)} pending={!run} />
            <Explain text={step.explain} />
          </>
        }
      />
      <p aria-live="polite" className="sr-only">
        {`Krok ${index + 1}: ${step.title}. ${run?.rows.join("; ") ?? ""}`}
      </p>
    </>
  )
}

/** Kroky, ktoré naozaj zapisujú do úložísk tohto webu (iba s predponou ukážok). */
export function StorageScene({ id, title, scenario }: StorageSceneProps) {
  return (
    <div className="my-6" data-scene="storage">
      <StepPlayer scene={id} steps={scenario.steps} label={title} tools={<ShortcutsHelp codeToggle={false} />}>
        <Body scenario={scenario} title={title} />
      </StepPlayer>
    </div>
  )
}
