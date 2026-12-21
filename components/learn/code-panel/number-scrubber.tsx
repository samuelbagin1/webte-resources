"use client"

import { useRef, type KeyboardEvent, type PointerEvent } from "react"

import { nudge, type Range } from "@/lib/edit/numbers"
import type { HighlightLine } from "@/lib/highlight"

import { CodeLineContent } from "./code-block"

/** Vodorovné pixely ťahania na jeden krok hodnoty. */
const PIXELS_PER_STEP = 4

/** Props ťahateľného čísla v kóde. */
export type NumberScrubberProps = {
  value: number
  /** Číslo s jednotkou, ako je v kóde. */
  text: string
  tokens?: HighlightLine
  range: Range
  /** Prístupný názov, napr. `padding pravidla .karta`. */
  label: string
  onChange: (value: number) => void
  /** Vráti hodnotu kroku. */
  onReset: () => void
}

/** Koľko krokov znamená klávesa; `null` pre iné klávesy. */
function keyDelta(key: string, shift: boolean): number | null {
  const by: Record<string, number> = {
    ArrowUp: 1,
    ArrowRight: 1,
    ArrowDown: -1,
    ArrowLeft: -1,
    PageUp: 10,
    PageDown: -10,
    Home: -Infinity,
    End: Infinity,
  }
  const delta = by[key]
  return delta === undefined ? null : delta * (shift ? 10 : 1)
}

/** Ťahanie vodorovne: `touch-action: pan-y` nechá stránku posúvať zvisle. */
function useDrag({ value, range, onChange }: NumberScrubberProps) {
  const drag = useRef<{ x: number; value: number; last: number } | null>(null)
  const end = () => {
    drag.current = null
  }
  return {
    onPointerDown: (e: PointerEvent<HTMLElement>) => {
      e.currentTarget.setPointerCapture?.(e.pointerId)
      e.currentTarget.focus()
      drag.current = { x: e.clientX, value, last: value }
    },
    onPointerMove: (e: PointerEvent<HTMLElement>) => {
      const from = drag.current
      if (!from) return
      const steps = Math.trunc((e.clientX - from.x) / PIXELS_PER_STEP)
      const next = nudge(from.value, steps, range)
      if (next === from.last) return
      from.last = next
      onChange(next)
    },
    onPointerUp: end,
    onPointerCancel: end,
  }
}

/**
 * Číslo v kóde, ktoré sa dá ťahať myšou alebo prstom vodorovne a meniť
 * šípkami (`Shift` po 10 krokoch, `Home`, `End`, `Escape` vráti hodnotu kroku).
 */
export function NumberScrubber(props: NumberScrubberProps) {
  const { value, text, tokens, range, label } = props
  const drag = useDrag(props)

  function onKeyDown(e: KeyboardEvent) {
    const delta = keyDelta(e.key, e.shiftKey)
    if (delta === null && e.key !== "Escape") return
    // Šípky nesmú zmeniť krok scény ani presunúť fokus medzi riadkami.
    e.preventDefault()
    e.stopPropagation()
    if (delta === null) props.onReset()
    else props.onChange(nudge(value, delta, range))
  }

  return (
    <span
      role="spinbutton"
      tabIndex={0}
      aria-label={`${label}: ťahaním alebo šípkami`}
      aria-valuenow={value}
      aria-valuemin={range.min}
      aria-valuemax={range.max}
      aria-valuetext={text}
      className="inline-block min-w-6 cursor-ew-resize touch-pan-y rounded-sm border-b-2 border-dashed border-css px-0.5 text-center select-none hover:bg-foreground/10 focus-visible:outline-2 focus-visible:outline-ring"
      onKeyDown={onKeyDown}
      onClick={(e) => e.stopPropagation()}
      {...drag}
    >
      <CodeLineContent text={text} tokens={tokens} />
    </span>
  )
}
