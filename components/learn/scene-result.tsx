"use client"

import type { ReactNode } from "react"

import { Button } from "@/components/ui/button"
import type { ChangeRows } from "@/lib/diff/style-diff"
import type { StepMeta } from "@/lib/scenario/types"

import { ChangeLog } from "./change-log"
import { Explain } from "./explain"
import { Predict } from "./predict"

/** Props pravej strany scény. */
export type SceneResultProps = {
  /** Iframe náhľadu (vyrába ho `Scene`). */
  preview: ReactNode
  /** Ovládače vlastností pod náhľadom. */
  controls?: ReactNode
  /** Vizualizér za vysvetlením (box model, tabuľa špecificity, `NthRuler`, …). */
  details?: ReactNode
  step: StepMeta
  /** Výsledok kroku je skrytý, kým používateľ neodpovie alebo nepreskočí. */
  gated: boolean
  /** Predpoveď tohto kroku už bola odhalená. */
  resolved: boolean
  onResolve: () => void
  changes: ChangeRows | null
  error: string | null
  /** Používateľ zmenil šírku náhľadu oproti kroku. */
  resized?: boolean
  /** Úpravy používateľa: riadky voči stavu kroku a návrat naň. */
  edited?: { changes: ChangeRows | null; onReset: () => void }
  /** Ihrisko: panel ukazuje iba úpravy, nie kroky. */
  playground?: boolean
}

/** Tlačidlo návratu na stav kroku (ihrisko: na východiskové hodnoty). */
function Reset({
  onReset,
  playground,
}: {
  onReset: () => void
  playground?: boolean
}) {
  return (
    <Button type="button" variant="outline" size="xs" onClick={onReset}>
      {playground ? "Obnoviť hodnoty" : "Obnoviť krok"}
    </Button>
  )
}

/** Panel zmien: bez úprav zmeny kroku, s úpravami to, čo zmenili úpravy. */
function Changes({
  step,
  changes,
  edited,
  playground,
}: Pick<SceneResultProps, "step" | "changes" | "edited" | "playground">) {
  if (playground && !edited) return null
  // Výpočet kroku neplatí pre upravené hodnoty.
  const [shown, title, math] = edited
    ? [edited.changes, "Čo zmenili tvoje úpravy", undefined]
    : [changes, undefined, step.math]
  return (
    <ChangeLog
      title={title}
      rows={shown?.rows ?? []}
      more={shown?.more}
      isEmpty={shown?.isEmpty}
      math={math}
      pending={!shown}
      action={
        edited && <Reset onReset={edited.onReset} playground={playground} />
      }
    />
  )
}

/** Upozornenie, že vysvetlenie kroku neplatí pre zmenený stav. */
function Caveats({ edited, resized, playground }: SceneResultProps) {
  if (playground) return null
  return (
    <>
      {edited && (
        <p className="text-xs text-muted-foreground">
          Vysvetlenie platí pre pôvodné hodnoty kroku.
        </p>
      )}
      {resized && (
        <p className="text-xs text-muted-foreground">
          Vysvetlenie platí pre šírku náhľadu v kroku; panel zmien ukazuje
          zvolenú šírku.
        </p>
      )}
    </>
  )
}

/**
 * Pravá strana scény: náhľad, ovládače, predpoveď (ak ju krok má), po jej
 * odhalení panel zmien s vysvetlením a na konci vizualizér prekrytia. Iba skladá
 * hotové časti.
 */
export function SceneResult(props: SceneResultProps) {
  const { preview, controls, details, step, gated, error } = props
  return (
    <div className="@container flex flex-col gap-2">
      {preview}
      {controls}
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      {step.predict && (
        <Predict
          key={step.id}
          predict={step.predict}
          resolved={props.resolved}
          onResolve={props.onResolve}
        />
      )}
      {!gated && !error && <Changes {...props} />}
      {!gated && <Explain text={step.explain} />}
      {!gated && <Caveats {...props} />}
      {details}
    </div>
  )
}
