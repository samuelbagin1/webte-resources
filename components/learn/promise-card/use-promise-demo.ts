"use client"

import { useMemo, useState, useSyncExternalStore } from "react"

import { PROMISE_SOURCE } from "@/lib/async/promise-source"
import { runSource } from "@/lib/async/run-source"

/** Stav Promise a jeho hodnota alebo dôvod. */
export type PromiseState = {
  status: "pending" | "fulfilled" | "rejected"
  value: string
  log: string[]
}

type Demo = {
  p: Promise<unknown>
  resolve: (value: unknown) => void
  reject: (reason: unknown) => void
}

/** Posledné volanie a stav tesne pred ním. */
export type Call = { name: string; before: PromiseState }

const PENDING: PromiseState = { status: "pending", value: "žiadna", log: [] }

type Observed = PromiseState & { generation: number }

const subscribe = () => () => {}

/** Nový Promise zo zobrazeného zdroja; zmeny starších inštancií sa ignorujú. */
function createDemo(generation: number, update: (patch: (s: Observed) => Partial<Observed>) => void): Demo {
  const own = (patch: (s: Observed) => Partial<Observed>) =>
    update((s) => (s.generation === generation ? patch(s) : {}))
  const log = (...args: unknown[]) => own((s) => ({ log: [...s.log, args.map(String).join(" ")] }))
  const demo = runSource<Demo>(PROMISE_SOURCE, { console: { log } }, "{ p, resolve, reject }")
  demo.p.then(
    (value) => own(() => ({ status: "fulfilled", value: JSON.stringify(value) })),
    (reason: Error) => own(() => ({ status: "rejected", value: `Error: ${reason.message}` }))
  )
  return demo
}

/** Skutočný Promise zo zobrazeného zdroja a jeho pozorovaný stav. */
export function usePromiseDemo() {
  const [state, setState] = useState<Observed>({ ...PENDING, generation: 0 })
  const [call, setCall] = useState<Call | null>(null)
  // Pred hydratáciou sú tlačidlá neaktívne, klik by nemal obsluhu.
  const ready = useSyncExternalStore(subscribe, () => true, () => false)
  const demo = useMemo(
    () => createDemo(state.generation, (patch) => setState((s) => ({ ...s, ...patch(s) }))),
    [state.generation]
  )

  function settle(kind: "resolve" | "reject") {
    const name = kind === "resolve" ? 'resolve("Anna")' : 'reject(new Error("chyba"))'
    setCall({ name, before: state })
    if (kind === "resolve") demo.resolve("Anna")
    else demo.reject(new Error("chyba"))
  }

  function restart() {
    setState((s) => ({ ...PENDING, generation: s.generation + 1 }))
    setCall(null)
  }

  return { state, call, ready, settle, restart }
}
