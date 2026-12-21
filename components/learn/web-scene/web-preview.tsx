"use client"

import { useEffect, useRef, useState } from "react"

import type { WebLayersDemo, WebPreviewFiles } from "@/lib/scenario/web-preview"

import { Sandbox } from "../sandbox/sandbox"
import { useSandbox } from "../sandbox/use-sandbox"

type Props = {
  files: WebPreviewFiles
  watch?: WebLayersDemo["watch"]
  onChange?: (before: number, after: number) => void
}

function useDocument({ files: { html, css, js }, watch, onChange }: Props) {
  const { ready, generation, client, iframeRef, srcdoc } = useSandbox({
    tailwind: false,
  })
  const [loaded, setLoaded] = useState(-1)
  const [error, setError] = useState(-1)
  const callback = useRef(onChange)
  useEffect(() => {
    callback.current = onChange
  }, [onChange])
  useEffect(() => {
    if (!ready) return
    let current = true
    let trigger: string[] = []
    let count = 0
    const fail = () => {
      if (current) setError(generation)
    }
    const unsubscribe = client.on((event) => {
      if (!watch || event.type !== "click" || !trigger.includes(event.path))
        return
      void client
        .query(watch.items)
        .then((result) => {
          if (!current) return
          callback.current?.(count, result.count)
          count = result.count
        })
        .catch(fail)
    })
    async function render() {
      await client.render(html, css, false, js)
      if (watch) {
        const [button, items] = await Promise.all([
          client.query(watch.trigger),
          client.query(watch.items),
        ])
        trigger = button.paths
        count = items.count
      }
      if (current) setLoaded(generation)
    }
    void render().catch(fail)
    return () => {
      current = false
      unsubscribe()
    }
  }, [ready, generation, client, html, css, js, watch])
  return {
    iframeRef,
    srcdoc,
    loaded: loaded === generation,
    error: error === generation,
  }
}

/** Pripojí zdroje k čerstvému izolovanému dokumentu a voliteľne zmeria zmenu počtu uzlov po kliknutí. */
export function WebPreview(props: Props) {
  const { iframeRef, srcdoc, loaded, error } = useDocument(props)
  return (
    <div
      data-sandbox-ready={loaded}
      className="overflow-hidden rounded-xl border bg-card"
    >
      <Sandbox
        iframeRef={iframeRef}
        srcdoc={srcdoc}
        title="Náhľad stránky"
        className="block h-56 w-full bg-white"
      />
      {error && (
        <p role="status" className="p-2 text-sm">
          Náhľad sa nepodarilo načítať.
        </p>
      )}
    </div>
  )
}
