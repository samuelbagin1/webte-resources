"use client"

import { useEffect, useState, type RefObject } from "react"

/**
 * `true`, keď sa prvok priblíži k obrazovke (a potom už stále). Bez
 * `IntersectionObserver` je `true` hneď.
 *
 * @param ref sledovaný prvok
 */
export function useNearViewport(ref: RefObject<Element | null>): boolean {
  const [near, setNear] = useState(false)
  useEffect(() => {
    const element = ref.current
    if (near || !element) return
    if (typeof IntersectionObserver === "undefined") {
      const timer = setTimeout(() => setNear(true))
      return () => clearTimeout(timer)
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) setNear(true)
      },
      { rootMargin: "200px" }
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [near, ref])
  return near
}
