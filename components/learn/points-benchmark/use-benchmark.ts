"use client"

import { useEffect, useRef, useState } from "react"

import { addFrame, startFrames, type FrameStats } from "@/lib/perf/frames"
import { summarize } from "@/lib/perf/points"

import { useReducedMotion } from "../use-reduced-motion"
import { runFrames } from "./run"
import { surface, type Technology } from "./surfaces"

/** Výsledok jednej technológie. */
export type BenchResult = { kind: Technology; count: number; fps: number; longest: number }

const NEXT: Record<Technology, Technology | null> = { svg: "canvas", canvas: null }

/** Zruší meranie, keď sa karta skryje alebo plocha odíde z obrazovky. */
function watchLeaving(element: Element, onLeave: () => void) {
  const hidden = () => document.hidden && onLeave()
  document.addEventListener("visibilitychange", hidden)
  const observer =
    typeof IntersectionObserver === "undefined"
      ? null
      : new IntersectionObserver(([entry]) => !entry.isIntersecting && onLeave())
  observer?.observe(element)
  return () => {
    document.removeEventListener("visibilitychange", hidden)
    observer?.disconnect()
  }
}

/** Stav merania: SVG, potom canvas; beží iba po spustení používateľom. */
export function useBenchmark(count: number) {
  const host = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()
  const [running, setRunning] = useState<Technology | null>(null)
  const [results, setResults] = useState<BenchResult[]>([])
  const [frames, setFrames] = useState<FrameStats>(() => startFrames(0))

  useEffect(() => {
    const element = host.current
    if (!running || !element) return
    let stats: FrameStats | null = null
    const draw = surface(running, element, count, reduced ? 0.25 : 2)
    const cancel = runFrames(
      draw,
      (now) => {
        stats = stats ? addFrame(stats, now) : startFrames(now)
        setFrames(stats)
      },
      (times) => {
        const summary = summarize(times)
        if (summary) setResults((old) => [...old, { kind: running, count, ...summary }])
        setRunning(NEXT[running])
      }
    )
    const unwatch = watchLeaving(element, () => setRunning(null))
    return () => {
      cancel()
      unwatch()
      element.replaceChildren()
    }
  }, [running, count, reduced])

  return {
    host,
    running,
    results,
    frames,
    start: () => {
      setResults([])
      setRunning("svg")
    },
    stop: () => setRunning(null),
  }
}
