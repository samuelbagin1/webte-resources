"use client"

import { useState } from "react"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import type { StorageScenario } from "@/lib/scenario/storage"
import { linesInStep } from "@/lib/step/line-time"

import { CodePanel } from "../code-panel/code-panel"
import { Explain } from "../explain"
import { SceneLayout } from "../scene-layout"
import { ShortcutsHelp } from "../shortcuts-help"
import { StepLog } from "../step-log"
import { StepPlayer } from "../step-player/step-player"
import { useStep } from "../step-player/use-step"
import { summaryRow } from "../summary-row"
import { TraceConsole } from "../trace/trace-console"
import { cleanStorage } from "./demo-storage"
import { StorageResult } from "./storage-result"
import { useStorageRun, type StorageRun } from "./use-storage-run"

/** Props scény nad skutočným úložiskom. */
export type StorageSceneProps = {
  id: string
  title: string
  /** Scenár zo `storageScenario`. */
  scenario: StorageScenario
}

/** Zmaže záznamy ukážok; potvrdenie platí do ďalšieho kroku. */
function CleanDemo({ paths, index }: { paths: string[]; index: number }) {
  const [cleaned, setCleaned] = useState<number | null>(null)
  const clean = () => {
    cleanStorage(paths)
    setCleaned(index)
  }
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button size="sm" variant="outline" onClick={clean}>
        Vyčistiť demo
      </Button>
      <p role="status" className="text-xs text-muted-foreground">
        {cleaned === index ? "Záznamy s predponou webte-demo: sú zmazané." : "Maže iba záznamy s predponou webte-demo:."}
      </p>
    </div>
  )
}

/** Karty úložiska, konzola a prípadná chyba zápisu. */
function Result({ scenario, run, index }: { scenario: StorageScenario; run: StorageRun | null; index: number }) {
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <StorageResult area={scenario.area} run={run} />
      <TraceConsole log={run?.log ?? []} added={run?.added ?? 0} />
      {run?.error && (
        <Alert variant="destructive">
          <AlertTitle>Úložisko nie je dostupné alebo je plné</AlertTitle>
          <AlertDescription>{run.error}</AlertDescription>
        </Alert>
      )}
      <CleanDemo paths={scenario.paths} index={index} />
    </div>
  )
}

function Body({ scenario, title }: Omit<StorageSceneProps, "id">) {
  const { index } = useStep()
  const step = scenario.steps[index]
  const run = useStorageRun(scenario, index)
  return (
    <>
      <SceneLayout
        code={<CodePanel label={`Kód: ${title}`} tabs={[{ id: "js", code: scenario.code, copy: scenario.source }]} />}
        result={<Result scenario={scenario} run={run} index={index} />}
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
      <StepPlayer scene={id} steps={scenario.steps} linesAt={(i) => linesInStep(scenario.code, i)} label={title} tools={<ShortcutsHelp codeToggle={false} />}>
        <Body scenario={scenario} title={title} />
      </StepPlayer>
    </div>
  )
}
