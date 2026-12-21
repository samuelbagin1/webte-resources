"use client"

import { useEffect, useRef, type Dispatch, type SetStateAction } from "react"

import { toChangeRows } from "@/lib/diff/style-diff"
import { watchAt } from "@/lib/scenario/css"

import { pushDiff } from "./css-scene-state"
import type { CssSceneOptions, Drawn } from "./use-css-scene"

/** Čas, za ktorý sa iframe prispôsobí novej šírke a posuvník sa ustáli. */
const SETTLE_MS = 200

type Input = {
  latest: { current: CssSceneOptions }
  step: number
  drawn: Drawn
  setDrawn: Dispatch<SetStateAction<Drawn>>
  userWidth: number | undefined
}

/** Zmeria zmeny kroku znova bez toho, aby náhľad ukázal medzistav. */
function remeasure({ latest, step, setDrawn }: Omit<Input, "drawn">) {
  const o = latest.current
  const watch = watchAt(o.scenario, step)
  if (!watch || o.override || o.scenario.steps[step].changes) return
  pushDiff(o, step, watch)
    .then((items) => {
      const changes = toChangeRows(items, { watch })
      setDrawn((d) => (d.step === step ? { ...d, changes } : d))
    })
    .catch(() => {})
}

/**
 * Prepočíta panel zmien kroku, keď sa zmenili podmienky merania: používateľ
 * zmenil šírku (napr. začne platiť `@media`), alebo sa zmena merala v skrytej
 * záložke, kde nemá iframe žiadne rozloženie.
 */
export function useResizeDiff(input: Input) {
  const { latest, step, drawn, setDrawn, userWidth } = input
  const last = useRef(userWidth)
  const unseen = useRef(false)
  const ready = step >= 0 && drawn.step === step

  useEffect(() => {
    if (!ready || last.current === userWidth) {
      last.current = userWidth
      return
    }
    const timer = setTimeout(() => {
      last.current = userWidth
      remeasure({ latest, step, setDrawn, userWidth })
    }, SETTLE_MS)
    return () => clearTimeout(timer)
  }, [userWidth, ready, latest, step, setDrawn])

  useEffect(() => {
    if (!ready) return
    const { client } = latest.current
    Promise.resolve()
      .then(() => client.measure("body"))
      .then(([body]) => {
        unseen.current = body?.rect.w === 0
      })
      .catch(() => {})
    return client.on((e) => {
      if (e.type !== "size" || !unseen.current || e.h === 0) return
      unseen.current = false
      remeasure({ latest, step, setDrawn, userWidth })
    })
  }, [drawn.tailwind, ready, latest, step, setDrawn, userWidth])
}
