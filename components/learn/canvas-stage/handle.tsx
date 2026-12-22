"use client"

import { type KeyboardEvent, type PointerEvent } from "react"

import type { CanvasSize } from "@/lib/canvas/types"

import { percentOf, viewBoxOf } from "./layout"

/** Props úchytu. */
export type HandleProps = {
  size: CanvasSize
  label: string
  mark: string
  x: number
  y: number
  onMove: (x: number, y: number) => void
}

const ARROWS: Record<string, [number, number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
}

/**
 * Ťahateľný bod nad plátnom. Šípky ho posúvajú po 5, so `Shift` po 1. Názov a
 * aktuálne súradnice sa ohlasujú ako hodnota posuvníka.
 */
export function Handle({ size, label, mark, x, y, onMove }: HandleProps) {
  const clamp = (value: number, max: number) => Math.min(max, Math.max(0, Math.round(value)))
  const move = (nx: number, ny: number) => onMove(clamp(nx, size.width), clamp(ny, size.height))

  function drag(event: PointerEvent<HTMLDivElement>) {
    if (!event.currentTarget.hasPointerCapture?.(event.pointerId)) return
    const box = viewBoxOf(size)
    const area = event.currentTarget.parentElement!.getBoundingClientRect()
    move(
      ((event.clientX - area.left) / area.width) * box.width + box.x,
      ((event.clientY - area.top) / area.height) * box.height + box.y
    )
  }

  function key(event: KeyboardEvent) {
    const arrow = ARROWS[event.key]
    if (!arrow) return
    // Šípky nesmú zmeniť krok scény.
    event.preventDefault()
    event.stopPropagation()
    const by = event.shiftKey ? 1 : 5
    move(x + arrow[0] * by, y + arrow[1] * by)
  }

  return (
    <div
      role="slider"
      tabIndex={0}
      aria-label={`${label}: šípky menia x a y`}
      aria-valuemin={0}
      aria-valuemax={size.width}
      aria-valuenow={x}
      aria-valuetext={`x ${x}, y ${y}`}
      style={percentOf(size, x, y)}
      className="absolute z-10 flex size-7 -translate-x-1/2 -translate-y-1/2 cursor-grab touch-none items-center justify-center rounded-full border-2 border-[#1d4ed8] bg-white/90 font-mono text-[0.625rem] font-bold text-[#1d4ed8] select-none focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#030c12]"
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture?.(event.pointerId)
        event.currentTarget.focus()
      }}
      onPointerMove={drag}
      onKeyDown={key}
    >
      {mark}
    </div>
  )
}
