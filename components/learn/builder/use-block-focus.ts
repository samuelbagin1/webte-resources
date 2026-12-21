import { useCallback, useEffect, useRef } from "react"

/**
 * Po akcii tlačidlom sa blok vykreslí na inom mieste (alebo zmizne), preto
 * fokus treba vrátiť: na jeho štítok, inak na výber cieľa palety.
 */
export function useBlockFocus() {
  const root = useRef<HTMLDivElement>(null)
  const timer = useRef<number>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])
  const focus = useCallback((id: string | null) => {
    window.clearTimeout(timer.current)
    // Menu pri zatvorení vracia fokus na svoj spúšťač; počkaj naň.
    timer.current = window.setTimeout(() => {
      const handle = id
        ? root.current?.querySelector<HTMLElement>(
            `[data-block-id="${id}"] > div > button`
          )
        : root.current?.querySelector<HTMLElement>("[data-builder-into]")
      handle?.focus()
    }, 80)
  }, [])
  return { root, focus }
}
