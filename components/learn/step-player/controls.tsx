"use client"

import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play as PlayIcon,
  RotateCcw,
} from "lucide-react"
import type { ReactNode } from "react"

import { buttonVariants } from "@/components/ui/button"
import { Slider } from "@/components/ui/slider"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"

import { Next, Play, Prev, ResetButton, Status, Step } from "./parts"
import { useStep } from "./use-step"

const dot =
  "size-3 rounded-full border border-muted-foreground/60 bg-background outline-none transition-colors duration-150 motion-reduce:transition-none data-[done]:border-primary data-[done]:bg-primary/50 data-[current]:border-primary data-[current]:bg-primary focus-visible:ring-3 focus-visible:ring-ring/40"

const iconButton = cn(
  buttonVariants({ variant: "outline", size: "icon-sm" }),
  "aria-disabled:pointer-events-none aria-disabled:opacity-50"
)

/** Popis aktuálneho kroku, napr. „krok 3/6 · Názov“. */
export function stepLabel(index: number, count: number, title: string): string {
  return `krok ${index + 1}/${count} · ${title}`
}

function Transport() {
  const { playing } = useStep()
  return (
    <div className="flex items-center gap-2">
      <Prev aria-label="Predchádzajúci krok" className={iconButton}>
        <ChevronLeft data-icon="inline-start" aria-hidden="true" />
      </Prev>
      <Play
        aria-label={playing ? "Pozastaviť" : "Prehrať"}
        className={iconButton}
      >
        {playing ? (
          <Pause aria-hidden="true" />
        ) : (
          <PlayIcon aria-hidden="true" />
        )}
      </Play>
      <Next aria-label="Ďalší krok" className={iconButton}>
        <ChevronRight data-icon="inline-end" aria-hidden="true" />
      </Next>
      <ResetButton aria-label="Od začiatku" className={iconButton}>
        <RotateCcw aria-hidden="true" />
      </ResetButton>
    </div>
  )
}

function Timeline() {
  const { index, count, api } = useStep()
  return (
    <Slider
      aria-label="Časová os krokov"
      min={0}
      max={Math.max(count - 1, 1)}
      step={1}
      value={[index]}
      onValueChange={(next, details) => {
        const target = Array.isArray(next) ? next[0] : next
        api.goTo(target, details?.event, "drag")
      }}
    />
  )
}

function Dots() {
  const { steps } = useStep()
  return (
    <div
      className="flex items-center justify-between gap-1"
      role="presentation"
    >
      {steps.map((s, i) => (
        <Tooltip key={s.id}>
          <TooltipTrigger
            render={
              <Step
                value={s.id}
                index={i}
                title={s.title}
                aria-label={`Krok ${i + 1}: ${s.title}`}
                className={dot}
              />
            }
          />
          <TooltipContent>{s.title}</TooltipContent>
        </Tooltip>
      ))}
    </div>
  )
}

/** Ovládacia lišta ako pri videu: ◀ ▶ ⏵/⏸ ↺, časová os, body krokov a popis kroku. */
export function StepControls({
  className,
  tools,
}: {
  className?: string
  /** Ďalšie tlačidlá na konci prvého riadku. */
  tools?: ReactNode
}) {
  const { index, count, step } = useStep()
  return (
    <div
      className={cn(
        "flex flex-col gap-3 rounded-xl border bg-card p-3 text-card-foreground",
        className
      )}
    >
      <div className="flex items-center gap-2">
        <Transport />
        {/* `w-0`: dlhý názov kroku nesmie určovať minimálnu šírku scény. */}
        <p
          className="w-0 min-w-0 flex-1 truncate text-sm text-muted-foreground"
          aria-hidden="true"
        >
          {stepLabel(index, count, step.title)}
        </p>
        {tools && <div className="ml-auto flex shrink-0 gap-2">{tools}</div>}
      </div>
      <Timeline />
      <Dots />
      <Status className="sr-only">{`Krok ${index + 1} z ${count}: ${step.title}`}</Status>
    </div>
  )
}
