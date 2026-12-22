"use client"

import { useCallback, useEffect, useRef, useState, type RefObject } from "react"

import { addFrame, startFrames, type FrameStats } from "@/lib/perf/frames"

type Listener = (now: number) => void

/** Či je prvok v okne a karta viditeľná; mimo toho sa nemeria. */
function watchVisibility(el: Element, onChange: (visible: boolean) => void) {
  let onScreen = typeof IntersectionObserver === "undefined"
  const update = () => onChange(onScreen && !document.hidden)
  const observer = onScreen
    ? null
    : new IntersectionObserver(([entry]) => {
        onScreen = entry.isIntersecting
        update()
      })
  observer?.observe(el)
  document.addEventListener("visibilitychange", update)
  update()
  return () => {
    observer?.disconnect()
    document.removeEventListener("visibilitychange", update)
  }
}

/**
 * Slučka `requestAnimationFrame` nad hlavným vláknom. Beží iba, kým je prvok
 * viditeľný. `onFrame` dostane čas snímky; stav sa obnovuje po oknách.
 */
export function useFrames(target: RefObject<Element | null>, onFrame?: Listener) {
  const stats = useRef<FrameStats>(startFrames(0))
  const listener = useRef(onFrame)
  const [view, setView] = useState({ samples: [] as number[], longest: 0, paused: true })

  useEffect(() => {
    listener.current = onFrame
  }, [onFrame])

  useEffect(() => {
    const el = target.current
    if (!el) return
    let frame = 0
    const tick = (now: number) => {
      const before = stats.current
      const next = addFrame(before, now)
      stats.current = next
      listener.current?.(now)
      if (next.samples !== before.samples || next.longest - before.longest > 100) {
        setView({ samples: next.samples, longest: next.longest, paused: false })
      }
      frame = requestAnimationFrame(tick)
    }
    const stop = watchVisibility(el, (visible) => {
      cancelAnimationFrame(frame)
      const { samples, longest } = stats.current
      // Čas prestávky sa nesmie tváriť ako zamrznutie.
      stats.current = startFrames(performance.now(), samples, longest)
      if (visible) frame = requestAnimationFrame(tick)
      setView((v) => ({ ...v, paused: !visible }))
    })
    return () => {
      stop()
      cancelAnimationFrame(frame)
    }
  }, [target])

  const reset = useCallback(() => {
    // Ostane iba posledná sekunda, aby história patrila novému behu.
    const samples = stats.current.samples.slice(-4)
    stats.current = { ...stats.current, samples, longest: 0 }
    setView((v) => ({ ...v, samples, longest: 0 }))
  }, [])

  return { ...view, reset }
}
