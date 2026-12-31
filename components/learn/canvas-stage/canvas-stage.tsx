"use client"

import { useMemo, useRef } from "react"

import { describeCanvas } from "@/lib/canvas/describe"
import { IDENTITY } from "@/lib/canvas/geometry"
import { segmentsOf } from "@/lib/canvas/path"
import { runCanvas } from "@/lib/canvas/run"
import type { CanvasSize, CanvasState } from "@/lib/canvas/types"

import { GradientOverlay } from "./gradient-overlay"
import { Grid } from "./grid"
import { Handle, type HandleProps } from "./handle"
import { INK, percentOf, viewBoxOf } from "./layout"
import { PathOverlay } from "./path-overlay"
import { Protractor } from "./protractor"
import { TextGuides } from "./text-guides"
import { useCanvasPaint } from "./use-canvas-paint"

/** Props plochy s plátnom. */
export type CanvasStageProps = {
  /** Kód, ktorý sa vykoná na plátne. */
  code: string
  size: CanvasSize
  /** Prístupný názov plátna. */
  label: string
  handles?: (Omit<HandleProps, "size"> & { key: string })[]
  /** Uhlomer aj po nakreslení oblúka (predvolene iba kým čaká v ceste). */
  protractor?: "always"
}

/** Bod posledného textu, kým sa po ňom nenakreslí niečo iné. */
const textAnchor = ({ painted, anchor }: CanvasState) =>
  painted.at(-1)?.kind === "fillText" ? anchor : undefined

/** Prekrytie nad pixelmi: mriežka, gradient, uhlomer, text a cesta. */
function Overlay({ state, gradient, protractor }: { state: CanvasState; gradient: boolean; protractor: boolean }) {
  const { size, matrix } = state
  const box = viewBoxOf(size)
  const moved = matrix.some((v, i) => v !== IDENTITY[i])
  const waiting = segmentsOf(state).some((s) => s.kind === "arc" && !s.painted)
  const last = state.gradients.at(-1)
  // Po zmene sústavy už krok nie je o zarovnaní textu.
  const anchor = moved ? undefined : textAnchor(state)
  return (
    <svg
      aria-hidden
      viewBox={`${box.x} ${box.y} ${box.width} ${box.height}`}
      className="pointer-events-none absolute inset-0 size-full font-mono"
    >
      <Grid size={size} />
      <rect width={size.width} height={size.height} fill="none" stroke={INK.axis} strokeWidth={0.5} />
      {moved && (
        <g transform={`matrix(${matrix.join(" ")})`}>
          <Grid size={size} moved />
        </g>
      )}
      {gradient && last && <GradientOverlay gradient={last} />}
      {state.arc && (waiting || protractor) && <Protractor arc={state.arc} />}
      {anchor && <TextGuides anchor={anchor} size={size} />}
      <PathOverlay state={state} />
    </svg>
  )
}

/**
 * Plátno so skutočnými pixelmi a prekrytím, ktoré ukazuje stav kontextu: cestu,
 * pero, uhly a sústavu súradníc. „Papier“ je biely v oboch témach.
 */
export function CanvasStage({ code, size, label, handles = [], protractor }: CanvasStageProps) {
  const canvas = useRef<HTMLCanvasElement>(null)
  useCanvasPaint(canvas, code, size)
  const state = useMemo(() => runCanvas(code, size).state, [code, size])
  const box = viewBoxOf(size)
  return (
    <div
      data-slot="canvas-stage"
      className="relative mx-auto w-full max-w-[385px] rounded-lg bg-white ring-1 ring-border"
      style={{ aspectRatio: `${box.width} / ${box.height}` }}
    >
      <canvas
        ref={canvas}
        role="img"
        aria-label={`${label}. ${describeCanvas(state)}`}
        className="absolute"
        style={{
          ...percentOf(size, 0, 0),
          width: `${(size.width / box.width) * 100}%`,
          height: `${(size.height / box.height) * 100}%`,
        }}
      />
      <Overlay state={state} gradient={handles.length > 0} protractor={protractor === "always"} />
      {handles.map(({ key, ...handle }) => (
        <Handle key={key} size={size} {...handle} />
      ))}
    </div>
  )
}
