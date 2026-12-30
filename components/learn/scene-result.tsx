"use client"

import type { ReactNode } from "react"

import { Button } from "@/components/ui/button"
import type { ChangeRows } from "@/lib/diff/style-diff"
import type { StepMeta } from "@/lib/scenario/types"
import { cn } from "@/lib/utils"

import { Explain } from "./explain"
import { StepLog } from "./step-log"

/** Props panelu zmien a vysvetlenia. */
export type SceneNotesProps = {
  step: StepMeta
  changes: ChangeRows | null
  /** Krok sa nepodarilo aplikovať: panel zmien sa neukáže. */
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
}: Pick<SceneNotesProps, "step" | "changes" | "edited" | "playground">) {
  if (playground && !edited) return null
  // Výpočet kroku neplatí pre upravené hodnoty.
  const [shown, title, math] = edited
    ? [edited.changes, "Čo zmenili tvoje úpravy", undefined]
    : [changes, undefined, step.math]
  return (
    <StepLog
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
function Caveats({ edited, resized, playground }: SceneNotesProps) {
  if (playground) return null
  return (
    <>
      {edited && (
        <p data-explanation className="text-xs text-muted-foreground">
          Vysvetlenie platí pre pôvodné hodnoty kroku.
        </p>
      )}
      {resized && (
        <p data-explanation className="text-xs text-muted-foreground">
          Vysvetlenie platí pre šírku náhľadu v kroku; panel zmien ukazuje
          zvolenú šírku.
        </p>
      )}
    </>
  )
}

/** Bočný panel scény: zmeny kroku alebo úprav a vysvetlenie. */
export function SceneNotes(props: SceneNotesProps) {
  return (
    <>
      {!props.error && <Changes {...props} />}
      <Explain text={props.step.explain} />
      <Caveats {...props} />
    </>
  )
}

/** Props výsledku scény. */
export type SceneResultProps = {
  /** Iframe náhľadu (vyrába ho `Scene`). */
  preview: ReactNode
  /** Ovládače vlastností pod náhľadom. */
  controls?: ReactNode
  /** Vizualizér pod ovládačmi (box model, tabuľa špecificity, `NthRuler`, …). */
  details?: ReactNode
  error: string | null
  /** Vizualizér je v širokom priestore vedľa náhľadu, nie pod ním. */
  beside?: boolean
  /** Ovládače nad náhľadom na celú šírku (ihrisko), aby pri nich bolo vidno výsledok. */
  controlsFirst?: boolean
}

/** Výsledok scény: náhľad na voľnú výšku, ovládače a vizualizér prekrytia. */
export function SceneResult({ preview, controls, details, error, beside, controlsFirst }: SceneResultProps) {
  return (
    <div className="@container flex min-h-full flex-col gap-2">
      {controlsFirst && controls}
      <div className={cn("flex flex-1 flex-col gap-2", beside && "@xl:flex-row @xl:gap-4")}>
        <div className={cn("flex min-w-0 flex-col gap-2", beside ? "flex-1" : "grow")}>
          {preview}
          {!controlsFirst && controls}
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
        </div>
        {details && <div className={cn("min-w-0", beside && "@xl:w-1/2")}>{details}</div>}
      </div>
    </div>
  )
}
