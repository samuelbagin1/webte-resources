"use client"

import { useEffect, useRef, type RefObject } from "react"

/** Dostane čas snímky a rozostup od predošlej v ms. */
export type FrameListener = (now: number, gap: number) => void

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

/** Slučka `requestAnimationFrame` nad hlavným vláknom. Beží iba, kým je prvok viditeľný. */
export function useFrameGaps(target: RefObject<Element | null>, onFrame: FrameListener) {
  const listener = useRef(onFrame)

  useEffect(() => {
    listener.current = onFrame
  }, [onFrame])

  useEffect(() => {
    const el = target.current
    if (!el) return
    let frame = 0
    let last = 0
    const tick = (now: number) => {
      // Prvá snímka môže mať čas tesne pred `last` (`performance.now()` je novší).
      listener.current(now, Math.max(0, now - last))
      last = now
      frame = requestAnimationFrame(tick)
    }
    const stop = watchVisibility(el, (visible) => {
      cancelAnimationFrame(frame)
      // Čas prestávky sa nesmie tváriť ako zamrznutie.
      last = performance.now()
      if (visible) frame = requestAnimationFrame(tick)
    })
    return () => {
      stop()
      cancelAnimationFrame(frame)
    }
  }, [target])
}
