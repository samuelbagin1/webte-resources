"use client"

import { useEffect, useRef } from "react"

import { revealStep } from "./reveal-step"

/** Obnovenie a návrat v histórii: polohu stránky obnovuje prehliadač. */
function restoredByBrowser(): boolean {
  const [entry] = performance.getEntriesByType?.("navigation") ?? []
  const type = (entry as PerformanceNavigationTiming | undefined)?.type
  return type === "reload" || type === "back_forward"
}

/**
 * Odkaz na krok (`#krok-<scena>-<n>`) posunie stránku na scénu: po načítaní,
 * po prechode na inú stránku a po `hashchange`. Zmena kroku na stránke zapisuje
 * hash cez `replaceState`, takže stránku neposúva.
 */
export function useStepLink(pathname: string) {
  // Adresa z `window.location` (s `basePath`), aby sa dala porovnať v `popstate`.
  const current = useRef<string | null>(null)
  const traversed = useRef(false)
  useEffect(() => {
    // Návrat na inú stránku; posun v rámci stránky rieši `hashchange`.
    const onPopState = () => {
      if (window.location.pathname !== current.current) traversed.current = true
    }
    window.addEventListener("popstate", onPopState)
    return () => window.removeEventListener("popstate", onPopState)
  }, [])
  useEffect(() => {
    const restored = current.current === null ? restoredByBrowser() : traversed.current
    current.current = window.location.pathname
    traversed.current = false
    let stop = restored ? () => {} : revealStep(window.location.hash)
    const onHashChange = () => {
      stop()
      stop = revealStep(window.location.hash)
    }
    window.addEventListener("hashchange", onHashChange)
    return () => {
      stop()
      window.removeEventListener("hashchange", onHashChange)
    }
  }, [pathname])
}
