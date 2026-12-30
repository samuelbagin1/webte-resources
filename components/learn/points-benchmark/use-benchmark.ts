"use client"

import { useEffect, useRef, useState } from "react"

import { addFrame, startFrames, type FrameStats } from "@/lib/perf/frames"
import { POINT_COUNTS, RUNS, summarize, type BenchResult, type Technology } from "@/lib/perf/points"

import { useReducedMotion } from "../use-reduced-motion"
import { runFrames } from "./run"
import { surface } from "./surfaces"

/** Zruší meranie, keď sa karta skryje alebo celá časť odíde z obrazovky. */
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

/** Počet bodov v ploche: z posledného behu tejto technológie, v pokoji najmenší. */
const shownCount = (kind: Technology, turn: number | null) =>
  RUNS.slice(0, (turn ?? -1) + 1).findLast((run) => run.kind === kind)?.count ?? POINT_COUNTS[0]

/** Stav merania: behy z `RUNS` po sebe, iba po spustení používateľom. */
export function useBenchmark() {
  const section = useRef<HTMLElement>(null)
  const svg = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()
  /** Poradie behu v `RUNS`; `null` v pokoji. */
  const [turn, setTurn] = useState<number | null>(null)
  const [results, setResults] = useState<BenchResult[]>([])
  const [fps, setFps] = useState<number | null>(null)

  // V pokoji sú v oboch plochách nehybné body.
  useEffect(() => {
    if (turn !== null) return
    surface("svg", svg.current!, POINT_COUNTS[0], 0)(0)
    surface("canvas", canvas.current!, POINT_COUNTS[0], 0)(0)
  }, [turn])

  useEffect(() => {
    if (turn === null) return
    const { kind, count } = RUNS[turn]
    const host = (kind === "svg" ? svg : canvas).current!
    let stats: FrameStats | null = null
    const cancel = runFrames(
      surface(kind, host, count, reduced ? 0.25 : 2),
      (now) => {
        stats = stats ? addFrame(stats, now) : startFrames(now)
        setFps(stats.samples.at(-1) ?? null)
      },
      (times) => {
        const summary = summarize(times)
        if (summary) setResults((old) => [...old, { kind, count, ...summary }])
        setFps(null)
        setTurn(turn + 1 < RUNS.length ? turn + 1 : null)
      }
    )
    const unwatch = watchLeaving(section.current!, () => setTurn(null))
    return () => {
      cancel()
      unwatch()
    }
  }, [turn, reduced])

  return {
    section,
    hosts: { svg, canvas },
    turn,
    results,
    fps,
    countOf: (kind: Technology) => shownCount(kind, turn),
    start: () => {
      setResults([])
      setFps(null)
      setTurn(0)
    },
    stop: () => setTurn(null),
  }
}
