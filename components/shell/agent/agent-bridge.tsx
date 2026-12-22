"use client"

import { useRouter } from "next/navigation"
import { useEffect } from "react"

import type { ModelContext } from "@/lib/agent"
import type { NavChapter } from "@/lib/content/nav"

/**
 * Registrácia nástrojov WebMCP. Bez `document.modelContext` nerobí nič a kód
 * nástrojov sa nesťahuje.
 */
export function AgentBridge({ chapters }: { chapters: NavChapter[] }) {
  const router = useRouter()
  useEffect(() => {
    const context = (document as Document & { modelContext?: ModelContext }).modelContext
    if (typeof context?.registerTool !== "function") return
    let stop: (() => void) | undefined
    let cancelled = false
    void import("./session").then(({ startAgentSession }) => {
      if (!cancelled) stop = startAgentSession({ context, chapters, navigate: (href) => router.push(href) })
    })
    return () => {
      cancelled = true
      stop?.()
    }
  }, [chapters, router])
  return null
}
