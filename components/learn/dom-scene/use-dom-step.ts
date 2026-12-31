"use client"

import { useEffect, useMemo, useRef, useState } from "react"

import type { DomCursor, DomKept, DomProperty, DomSnapshot } from "@/lib/dom/types"
import { parserSource, type DomScenario } from "@/lib/scenario/dom"

import { useSandbox } from "../sandbox/use-sandbox"

/** Po tomto čase bez odpovede sa ukáže hláška; neskoršia odpoveď ju zruší. */
const SLOW_MS = 3000
const NOTHING: DomKept = { start: "", end: "" }

function parserInput(scenario: Extract<DomScenario, { mode: "parser" }>, index: number, token?: number) {
  const frame = scenario.frames[index]
  const last = scenario.frames[index - 1]?.implied ?? ["html", "head", "body"]
  const previousToken = token !== undefined && token > 1
  const implied = token === 0 ? last : frame?.implied ?? []
  return {
    html: parserSource(scenario, index, token),
    from: previousToken ? parserSource(scenario, index, token - 1) : parserSource(scenario, index - 1),
    css: "", blocks: [], implied, fromImplied: previousToken ? implied : last,
    target: frame?.target,
  }
}

function inputOf(scenario: DomScenario, index: number, formatted: boolean, token?: number) {
  if (scenario.mode === "parser") return parserInput(scenario, index, token)
  return {
    html: formatted ? scenario.formatted ?? scenario.html : scenario.html,
    css: scenario.css, lab: scenario.lab, keep: scenario.keep,
    blocks: scenario.blocks.slice(0, index + 1),
    implied: [], fromImplied: [], goal: scenario.navigation?.goal,
  }
}

type Loaded = {
  key: string
  generation: number
  id: string
  before: DomSnapshot
  snapshot: DomSnapshot
  liveBefore?: DomSnapshot
  formatBefore?: DomSnapshot
  cursor: DomCursor
  previousCursor?: DomCursor
  height?: number
  /** Krok obsahuje prvky, ktoré používateľ pridal v inom kroku. */
  restored: boolean
}

/** Prehrá krok v samostatnom dokumente a spáruje udalosti s tým istým prehratím. */
export function useDomStep(scenario: DomScenario, index: number, formatted: boolean, replay: number, token?: number) {
  const request = useMemo(() => inputOf(scenario, index, formatted, token), [scenario, index, formatted, token])
  const position = `${index}-${replay}-${token ?? "full"}`
  const key = `${position}-${Number(formatted)}`
  const sandbox = useSandbox({
    tailwind: false, dom: { key, doctype: /^(?:\s|<!--[\s\S]*?-->)*<!doctype\s/i.test(request.html) },
  })
  const { client, ready, generation } = sandbox
  const [loaded, setLoaded] = useState<Loaded>()
  const [error, setError] = useState("")
  // Mimo stavu: nové kliknutie nesmie spustiť prehratie kroku odznova.
  const added = useRef(NOTHING)
  const shown = loaded?.key === key && loaded.generation === generation ? loaded : undefined

  useEffect(() => {
    if (!ready) return
    let active = true
    let id = ""
    const stall = () => { if (active) setError(`${key}/${generation}`) }
    const slow = setTimeout(stall, SLOW_MS)
    const unsubscribe = client.on((event) => {
      if (!active) return
      if (event.type === "size") {
        setLoaded((previous) => previous?.id === id ? { ...previous, height: event.h } : previous)
        return
      }
      if (event.type !== "mutation" || event.renderId !== id) return
      added.current = event.added ?? NOTHING
      setLoaded((previous) => previous?.id === id
        ? { ...previous, snapshot: event.tree, liveBefore: previous.snapshot }
        : previous)
    })
    const { start, end } = added.current
    const restore = start || end ? { start, end } : undefined
    void client.domRender({ ...request, restore }).then((result) => {
      if (!active) return
      id = result.id
      setError("")
      setLoaded((previous) => ({
        ...result, key, generation, restored: !!restore,
        formatBefore: previous?.key === `${position}-${Number(!formatted)}` ? previous.snapshot : undefined,
      }))
    }).catch(stall).finally(() => clearTimeout(slow))
    return () => { active = false; clearTimeout(slow); unsubscribe() }
  }, [client, ready, generation, key, request, position, formatted])

  function navigate(property: DomProperty | "reset", index?: number) {
    if (!shown) return
    const renderId = shown.id
    void client.domNavigate({ property, index, renderId }).then((cursor) => {
      if (cursor) setLoaded((previous) => previous?.id === renderId ? { ...previous, cursor, previousCursor: previous.cursor } : previous)
    }).catch(() => {})
  }

  async function command(source: string) {
    if (!shown) throw new Error("Náhľad sa ešte načítava.")
    await client.domCommand({ source, renderId: shown.id })
  }

  /** Zahodí prvky pridané používateľom; platí od ďalšieho prehratia. */
  function forget() {
    added.current = NOTHING
  }

  return { ...sandbox, shown, navigate, command, forget, failed: error === `${key}/${generation}` }
}
