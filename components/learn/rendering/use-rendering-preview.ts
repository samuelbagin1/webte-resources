"use client"

import { useEffect, useState } from "react"

import type { RenderingInspection } from "@/lib/rendering/inspection"
import type { RenderingFiles } from "@/lib/scenario/rendering"

import { useSandbox } from "../sandbox/use-sandbox"

const selector = "#ukazka"

type Reading = {
  files: RenderingFiles
  generation: number
  snapshot: RenderingInspection
  previous?: RenderingInspection
}

/** Vykreslí dôveryhodný zdroj a prijme len výsledok aktuálneho prehratia. */
export function useRenderingPreview(files: RenderingFiles, watchClick: boolean, onTargetClick: () => void) {
  const { ready, generation, client, iframeRef, srcdoc } = useSandbox({ tailwind: false, compactPreview: true })
  const [reading, setReading] = useState<Reading>()
  const [failure, setFailure] = useState<{ generation: number; files: RenderingFiles }>()

  useEffect(() => {
    if (!ready) return
    let current = true
    let path: string | undefined
    const fail = () => {
      if (current) setFailure({ generation, files })
    }
    function read(update: boolean) {
      return client.inspectRendering(selector).then((snapshot) => {
        if (!current) return
        path = snapshot.path
        setReading((old) => ({
          files, generation, snapshot,
          previous: update ? old?.previous : old?.snapshot,
        }))
      })
    }
    const unsubscribe = client.on((event) => {
      if (event.type === "size" && path) {
        void read(true).catch(fail)
      }
      if (event.type === "click" && event.path === path) {
        onTargetClick()
        if (watchClick) void read(true).catch(fail)
      }
    })
    void client.render(files.html, files.css ?? "", false, files.js)
      .then(() => { if (current) return read(false) })
      .catch(fail)
    return () => {
      current = false
      unsubscribe()
    }
  }, [ready, generation, client, files, watchClick, onTargetClick])

  const current = reading?.generation === generation ? reading : undefined
  const shown = current?.files === files ? current : undefined
  return {
    iframeRef, srcdoc, shown, height: current?.snapshot.previewHeight ?? 48,
    failed: failure?.generation === generation && failure.files === files,
    highlight: (active: boolean) => {
      if (shown) void client.highlight(selector, "hover", active ? 1500 : 0).catch(() => {})
    },
  }
}
