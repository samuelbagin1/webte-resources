"use client"

import Link from "next/link"
import { useState, type ComponentProps } from "react"

/**
 * Odkaz v dlhom zozname: cieľ sa nesťahuje už pri zobrazení, ale až keď naň
 * ukáže myš, dotyk alebo fokus. Desiatky odkazov na lekcie tak pri načítaní
 * stránky neposielajú desiatky požiadaviek.
 */
export function IntentLink({ onPointerEnter, onFocus, ...props }: ComponentProps<typeof Link>) {
  const [intent, setIntent] = useState(false)
  return (
    <Link
      {...props}
      prefetch={intent ? null : false}
      onPointerEnter={(event) => {
        setIntent(true)
        onPointerEnter?.(event)
      }}
      onFocus={(event) => {
        setIntent(true)
        onFocus?.(event)
      }}
    />
  )
}
