"use client"

import { useEffect, useState } from "react"

import { DEMO_CHANGED, readStorage, type DemoRead } from "./demo-storage"

/** Ako často sa čítajú cookies; o ich expirácii prehliadač neposiela udalosť. */
const POLL_MS = 500

/** Živé záznamy ukážok; `null` pred prvým čítaním v prehliadači. */
export function useDemoSnapshot(): DemoRead | null {
  const [json, setJson] = useState<string | null>(null)
  useEffect(() => {
    const read = () => setJson(JSON.stringify(readStorage()))
    const first = window.setTimeout(read, 0)
    const timer = window.setInterval(read, POLL_MS)
    window.addEventListener("storage", read)
    window.addEventListener(DEMO_CHANGED, read)
    return () => {
      window.clearTimeout(first)
      window.clearInterval(timer)
      window.removeEventListener("storage", read)
      window.removeEventListener(DEMO_CHANGED, read)
    }
  }, [])
  return json ? (JSON.parse(json) as DemoRead) : null
}
