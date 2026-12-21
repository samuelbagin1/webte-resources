"use client"

import { useCallback, useEffect, useRef, useState } from "react"

import { createBridge, type Bridge } from "@/lib/sandbox/bridge"
import type { RequestInput, Response } from "@/lib/sandbox/protocol"
import { buildSrcdoc } from "@/lib/sandbox/srcdoc"

/** Hook, ktorý drží most k iframe. Vracia `iframeRef` a `srcdoc` pre `<Sandbox>` a `request` na posielanie správ. */
export function useSandbox(options: { tailwind: boolean }) {
  const iframeRef = useRef<HTMLIFrameElement>(null)
  const bridgeRef = useRef<Bridge | null>(null)
  const srcdoc = buildSrcdoc({ tailwind: options.tailwind })
  // `ready` platí iba pre aktuálny srcdoc; po zmene srcdoc (iframe sa načíta znova) je opäť nepravdivé.
  const [readySrcdoc, setReadySrcdoc] = useState<string | null>(null)
  const srcdocRef = useRef(srcdoc)
  useEffect(() => {
    srcdocRef.current = srcdoc
  })

  useEffect(() => {
    const bridge = createBridge({
      target: () => iframeRef.current?.contentWindow ?? null,
      onEvent: (reply) => {
        if (reply.type === "ready") setReadySrcdoc(srcdocRef.current)
      },
    })
    bridgeRef.current = bridge
    // Prerenderovaný iframe mohol poslať `ready` skôr, než sa React hydratoval; ping ho vyvolá znova.
    bridge.request({ type: "ping" }).catch(() => {})
    return () => {
      bridge.dispose()
      bridgeRef.current = null
    }
  }, [])

  const request = useCallback((message: RequestInput): Promise<Response> => {
    const bridge = bridgeRef.current
    return bridge
      ? bridge.request(message)
      : Promise.reject(new Error("Most nie je pripravený"))
  }, [])

  return { iframeRef, srcdoc, ready: readySrcdoc === srcdoc, request }
}
