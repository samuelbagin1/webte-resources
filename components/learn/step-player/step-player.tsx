"use client"

import { useCallback, useState, type ReactNode } from "react"

import { cn } from "@/lib/utils"

import { SceneFrame } from "../scene-frame"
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
  /** Počet riadkov kódu v kroku; autoplay dá každému sekundu. Predvolene 1. */
  linesAt?: (index: number) => number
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
  linesAt,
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
      linesAt={linesAt}
      aria-label={label}
      className={cn("scroll-mt-4 rounded-[1.125rem] outline-ring focus-visible:outline-2 focus-visible:outline-offset-4", className)}
      // Stav kroku pre nástroje WebMCP (components/shell/agent/read-scenes.ts).
      data-step-scene={scene}
      data-step={index + 1}
      data-step-count={steps.length}
      data-step-title={steps[index]?.title}
    >
      <SceneFrame className="max-md:[reading-flow:flex-visual]">
        {/* Prehliadač si za kotvu posúvania nesmie vybrať obsah pod lištou. */}
        <div className="flex min-w-0 flex-col [overflow-anchor:none]">{children}</div>
        <StepControls tools={tools} className="border-t max-md:order-first max-md:border-t-0 max-md:border-b" />
      </SceneFrame>
    </Root>
  )
}
