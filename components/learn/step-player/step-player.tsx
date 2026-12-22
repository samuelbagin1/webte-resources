"use client"

import { useCallback, useState, type ReactNode } from "react"

import { cn } from "@/lib/utils"

import { StepControls } from "./controls"
import { Root } from "./parts"
import type { StepMeta } from "./use-step"
import { useStepHash } from "./use-step-hash"

/** Props prehrávača krokov. */
export type StepPlayerProps = {
  /** Id scény, tvorí hash `#krok-<scena>-<n>`. */
  scene: string
  /** Kroky scény v poradí. Aspoň jeden. */
  steps: readonly StepMeta[]
  /** Prístupný názov scény (aria-label skupiny). */
  label: string
  /** Interval autoplayu v ms (predvolene 1 200). */
  autoplayMs?: number
  className?: string
  /** Ďalšie tlačidlá na konci ovládacej lišty (napr. nápoveda skratiek). */
  tools?: ReactNode
  /** Obsah scény. Aktuálny krok číta cez `useStep()`. */
  children?: ReactNode
}

/**
 * Prehrávač krokov: skupina s klávesmi (← → medzera R), hashom v URL,
 * autoplayom a ovládacou lištou ako pri videu. Obsah scény dostane aktuálny krok cez `useStep()`.
 *
 * Do 767 px je lišta nad obsahom: výška výsledku sa medzi krokmi mení a lišta
 * pod ním by sa hýbala pod prstom. Poradie mení CSS, takže sa pri hydratácii nič
 * nepripája znova; `reading-flow` zladí poradie klávesnice s obrazovkou tam, kde ho
 * prehliadač pozná.
 */
export function StepPlayer({
  scene,
  steps,
  label,
  autoplayMs,
  className,
  tools,
  children,
}: StepPlayerProps) {
  const [index, setIndex] = useState(0)
  const onIndex = useCallback((next: number) => setIndex(next), [])
  useStepHash({ scene, count: steps.length, index, onIndex })

  return (
    <Root
      scene={scene}
      steps={steps}
      value={index}
      onValueChange={onIndex}
      autoplayMs={autoplayMs}
      aria-label={label}
      className={cn("flex scroll-mt-2 flex-col gap-3 rounded-xl outline-ring focus-visible:outline-2 focus-visible:outline-offset-4 max-md:[reading-flow:flex-visual]", className)}
      // Stav kroku pre nástroje WebMCP (components/shell/agent/read-scenes.ts).
      data-step-scene={scene}
      data-step={index + 1}
      data-step-count={steps.length}
      data-step-title={steps[index]?.title}
    >
      {/* Prehliadač si za kotvu posúvania nesmie vybrať obsah pod lištou. */}
      <div className="flex min-w-0 flex-col gap-3 [overflow-anchor:none]">{children}</div>
      <StepControls tools={tools} className="max-md:order-first" />
    </Root>
  )
}
