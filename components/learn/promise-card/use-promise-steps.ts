"use client"

import { useEffect, useState } from "react"

import type { PromiseOutcome } from "@/lib/async/promise-source"
import { PROMISE_STEPS } from "@/lib/async/promise-steps"
import { stepMs } from "@/lib/step/line-time"

/** Krokovanie a prehrávanie cesty; `count` je počet vykonaných krokov. */
export function usePromiseSteps() {
  const [outcome, setOutcome] = useState<PromiseOutcome>("ok")
  const [count, setCount] = useState(0)
  const [playing, setPlaying] = useState(false)
  const steps = PROMISE_STEPS[outcome]
  const finished = count === steps.length
  const running = playing && !finished

  useEffect(() => {
    if (!running) return
    const timer = window.setTimeout(() => setCount((c) => c + 1), stepMs(steps[count - 1].lines.length))
    return () => window.clearTimeout(timer)
  }, [running, count, steps])

  function reset() {
    setPlaying(false)
    setCount(0)
  }

  return {
    outcome,
    count,
    steps,
    finished,
    running,
    reset,
    choose(next: PromiseOutcome) {
      reset()
      setOutcome(next)
    },
    next() {
      setPlaying(false)
      setCount((c) => Math.min(c + 1, steps.length))
    },
    /** Spustí od začiatku alebo od aktuálneho kroku; počas behu pozastaví. */
    toggle() {
      if (running) return setPlaying(false)
      setCount(finished || count === 0 ? 1 : count)
      setPlaying(true)
    },
  }
}
