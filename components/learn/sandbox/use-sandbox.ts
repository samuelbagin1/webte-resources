"use client"

import { useEffect, useMemo, useRef, useState } from "react"

import { createBridge, type Bridge } from "@/lib/sandbox/bridge"
import { createClient, type SandboxClient } from "@/lib/sandbox/client"
import { buildSrcdoc } from "@/lib/sandbox/srcdoc"

const notReady = () => Promise.reject(new Error("Most nie je pripravený"))

/** Klient pred pripojením mosta: každé volanie odmietne, odbery sú prázdne. */
const offlineClient: SandboxClient = {
  render: notReady,
  domRender: notReady,
  domNavigate: notReady,
  domCommand: notReady,
  patchCss: notReady,
  setClasses: notReady,
  highlight: notReady,
  query: notReady,
  measure: notReady,
  utilities: notReady,
  inspectRendering: notReady,
  on: () => () => {},
}

/**
 * Hook, ktorý drží most k iframe. Vracia `iframeRef` a `srcdoc` pre `<Sandbox>`,
 * `ready`, `generation` (počet načítaní iframe; mení sa aj pri novom iframe s rovnakým srcdoc) a typovaného `client`-a (`render`, `patchCss`, `setClasses`, `highlight`, `query`, `measure`, `on`).
 */
export function useSandbox(options: Parameters<typeof buildSrcdoc>[0]) {
  const iframeRef = useRef<HTMLIFrameElement>(null)
  const [bridge, setBridge] = useState<Bridge | null>(null)
  const srcdoc = buildSrcdoc(options)
  // `ready` platí iba pre aktuálny srcdoc; po zmene srcdoc (iframe sa načíta znova) je opäť nepravdivé.
  const [readySrcdoc, setReadySrcdoc] = useState<string | null>(null)
  // Každé `ready` z iframe zvýši počet: aj nový iframe s rovnakým srcdoc (zmena rozloženia) je „nový“.
  const [generation, setGeneration] = useState(0)
  const srcdocRef = useRef(srcdoc)
  useEffect(() => {
    srcdocRef.current = srcdoc
  })

  useEffect(() => {
    const next = createBridge({
      target: () => iframeRef.current?.contentWindow ?? null,
      onEvent: (reply) => {
        if (reply.type !== "ready") return
        setReadySrcdoc(srcdocRef.current)
        setGeneration((n) => n + 1)
      },
    })
    setBridge(next)
    // Prerenderovaný iframe mohol poslať `ready` skôr, než sa React hydratoval; ping ho vyvolá znova.
    next.request({ type: "ping" }).catch(() => {})
    return () => {
      next.dispose()
      setBridge(null)
    }
  }, [])

  const client = useMemo(
    () => (bridge ? createClient(bridge) : offlineClient),
    [bridge]
  )

  return {
    iframeRef,
    srcdoc,
    ready: readySrcdoc === srcdoc,
    generation,
    client,
  }
}
