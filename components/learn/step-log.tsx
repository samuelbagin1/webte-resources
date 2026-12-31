"use client"

import { useContext, useEffect, useRef, useState } from "react"

import { cn } from "@/lib/utils"

import { ChangeBody, ChangeLog, type ChangeLogProps } from "./change-log"
import { StepContext, type StepContextValue } from "./step-player/use-step"

/** Zmeny jedného kroku v časovej osi. */
type Entry = Pick<ChangeLogProps, "rows" | "more" | "math" | "isEmpty">

/** Props časovej osi zmien. */
export type StepLogProps = ChangeLogProps & {
  /** Zmeny kroku, ktoré scenár pozná aj bez zobrazenia (preskočený krok tak nechýba). */
  entryAt?: (index: number) => Entry
  /** Riadky sú úprava používateľa a do osi nepatria; predvolene podľa tlačidla `action`. */
  edited?: boolean
  /** Pod zmenami je ešte diagram: osi ostane aspoň pár riadkov a panel sa posúva. */
  keepHistory?: boolean
}

/**
 * Zapamätá si zmeny každého dokončeného kroku. Úpravy používateľa (`edited`)
 * do časovej osi nepatria.
 */
function useEntries(index: number, { rows, more, math, isEmpty, pending, action, edited = !!action }: StepLogProps) {
  const [entries, setEntries] = useState<Record<number, { key: string; entry: Entry }>>({})
  const entry = { rows, more, math, isEmpty }
  // Riadky vznikajú pri každom vykreslení nanovo, preto sa porovnáva obsah.
  const key = JSON.stringify(entry)
  if (!pending && !edited && entries[index]?.key !== key) {
    setEntries({ ...entries, [index]: { key, entry } })
  }
  return entries
}

function Past({ steps, index, entryAt, keep }: { keep: boolean; steps: StepContextValue["steps"]; index: number; entryAt: (index: number) => Entry | undefined }) {
  const box = useRef<HTMLDivElement>(null)
  // Najnovší záznam susedí s aktuálnym krokom, starší sa odsunú nahor. Platí to aj
  // po domeraní kroku, keď aktuálne zmeny narastú a osi ostane menej miesta.
  useEffect(() => {
    const node = box.current
    if (!node) return
    const toEnd = () => {
      node.scrollTop = node.scrollHeight
    }
    toEnd()
    const observer = new ResizeObserver(toEnd)
    observer.observe(node)
    return () => observer.disconnect()
  }, [index])
  return (
    <div
      ref={box}
      role="region"
      aria-label="Predchádzajúce zmeny"
      tabIndex={0}
      data-step-history
      className={cn("max-h-48 shrink-0 overflow-auto @3xl:max-h-none @3xl:shrink", keep && "@3xl:min-h-24")}
    >
      <ol className="ml-1 flex flex-col gap-3 border-l pl-3">
        {steps.slice(0, index).map((step, i) => {
          const entry = entryAt(i)
          return (
            <li key={step.id} className="flex min-w-0 flex-col gap-1.5">
              <p className="text-xs font-medium text-muted-foreground">
                {i + 1}. {step.title}
              </p>
              {entry ? <ChangeBody {...entry} /> : <p className="text-xs text-muted-foreground">Preskočený krok</p>}
            </li>
          )
        })}
      </ol>
    </div>
  )
}

function Timeline({ context, entryAt, keepHistory = false, ...log }: StepLogProps & { context: StepContextValue }) {
  const { steps, index } = context
  const entries = useEntries(index, log)
  return (
    <>
      {index > 0 && <Past keep={keepHistory} steps={steps} index={index} entryAt={(i) => entryAt?.(i) ?? entries[i]?.entry} />}
      <ChangeLog {...log} />
    </>
  )
}

/**
 * „Čo sa zmenilo“ s časovou osou: zmeny predošlých krokov sú pod sebou v poradí
 * a za nimi zmeny aktuálneho kroku. Po návrate na skorší krok os končí pred ním.
 * Mimo `StepPlayer` (ihrisko) je to obyčajný `ChangeLog`.
 */
export function StepLog({ entryAt, keepHistory, ...log }: StepLogProps) {
  const context = useContext(StepContext)
  return context ? <Timeline context={context} entryAt={entryAt} keepHistory={keepHistory} {...log} /> : <ChangeLog {...log} />
}
