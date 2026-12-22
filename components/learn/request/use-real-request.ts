"use client"

import { useEffect, useRef, useState } from "react"

import { requestSource, type RequestApi } from "@/lib/async/request-source"
import { runSource } from "@/lib/async/run-source"

type Run = { controller: AbortController; xhr: XMLHttpRequest[] }

/** Zruší rozbehnuté požiadavky behu. */
function abort(run: Run | null) {
  run?.controller.abort()
  run?.xhr.forEach((xhr) => xhr.abort())
}

/**
 * Globálne funkcie behu: `fetch` dostane signál na zrušenie a obíde cache,
 * aby bola požiadavka viditeľná v DevTools; XHR sa zapíše na zrušenie.
 */
function globalsFor(run: Run, log: (text: string) => void) {
  const { signal } = run.controller
  return {
    console: {
      log: (...args: unknown[]) => {
        if (!signal.aborted) log(args.map(String).join(" "))
      },
    },
    fetch: (url: string) => fetch(url, { signal, cache: "no-store" }),
    XMLHttpRequest: class extends XMLHttpRequest {
      constructor() {
        super()
        run.xhr.push(this)
      }
    },
  }
}

/** Spustí zobrazený zdroj požiadavky na `url`; pri odchode zo stránky ju zruší. */
export function useRealRequest(api: RequestApi) {
  const [lines, setLines] = useState<string[]>([])
  const [url, setUrl] = useState<string | null>(null)
  const current = useRef<Run | null>(null)

  useEffect(() => () => abort(current.current), [])

  function start(target: string) {
    abort(current.current)
    const run = (current.current = { controller: new AbortController(), xhr: [] })
    setUrl(target)
    setLines([])
    runSource(requestSource(api, target), globalsFor(run, (text) => setLines((l) => [...l, text])))
  }

  return { lines, url, start }
}
