"use client"

import { useEffect, useState } from "react"

/** Hodnota, ktorá sa zmení až `ms` po poslednej zmene vstupu. */
export function useDebounced<T>(value: T, ms: number): T {
  const [settled, setSettled] = useState(value)
  useEffect(() => {
    const timer = setTimeout(() => setSettled(value), ms)
    return () => clearTimeout(timer)
  }, [value, ms])
  return settled
}
