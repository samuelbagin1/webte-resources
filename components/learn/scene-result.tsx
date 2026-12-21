"use client"

import type { ReactNode } from "react"

import type { ChangeRows } from "@/lib/diff/style-diff"
import type { StepMeta } from "@/lib/scenario/types"

import { ChangeLog } from "./change-log"
import { Explain } from "./explain"
import { Predict } from "./predict"

/** Props pravej strany scény. */
export type SceneResultProps = {
  /** Iframe náhľadu (vyrába ho `Scene`). */
  preview: ReactNode
  /** Voliteľný vizualizér pod náhľadom (napr. `NthRuler`). */
  visual?: ReactNode
  step: StepMeta
  /** Výsledok kroku je skrytý, kým používateľ neodpovie alebo nepreskočí. */
  gated: boolean
  /** Predpoveď tohto kroku už bola odhalená. */
  resolved: boolean
  onResolve: () => void
  changes: ChangeRows | null
  error: string | null
}

/**
 * Pravá strana scény: náhľad, potom predpoveď (ak ju krok má) a po jej
 * odhalení panel zmien s vysvetlením. Iba skladá hotové časti.
 */
export function SceneResult({
  preview,
  visual,
  step,
  gated,
  resolved,
  onResolve,
  changes,
  error,
}: SceneResultProps) {
  return (
    <div className="flex flex-col gap-3">
      {preview}
      {visual}
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      {step.predict && (
        <Predict
          key={step.id}
          predict={step.predict}
          resolved={resolved}
          onResolve={onResolve}
        />
      )}
      {!gated && !error && (
        <ChangeLog
          rows={changes?.rows ?? []}
          more={changes?.more}
          isEmpty={changes?.isEmpty}
          math={step.math}
          pending={!changes}
        />
      )}
      {!gated && <Explain text={step.explain} />}
    </div>
  )
}
