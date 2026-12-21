"use client"

import { useEffect, useRef, useState, type RefObject } from "react"

import { toChangeRows, type ChangeRows } from "@/lib/diff/style-diff"
import type { PreviewOverride } from "@/lib/edit/override"
import type { SandboxClient } from "@/lib/sandbox/client"

import { push, stateAt, withBase } from "./css-scene-state"
import { useOverride } from "./use-override"
import { useResizeDiff } from "./use-resize-diff"
import {
  targetAt,
  watchAt,
  type CssScenario,
} from "@/lib/scenario/css"

/** Dĺžka „zacielenia“ pred zmenou (PLAN §4, princíp 3). */
export const AIM_MS = 600

/** Voľby `useCssScene`. */
export type CssSceneOptions = {
  scenario: CssScenario
  /** Klient sandboxu (v testoch podvrhnutý). */
  client: SandboxClient
  /** Iframe je načítaný a most pripravený. */
  ready: boolean
  /** Počet načítaní iframe (`useSandbox().generation`); zmena znamená nový iframe, ktorý treba vykresliť znova. */
  generation?: number
  /** Režim Tailwind: zmena ide cez `setClasses`, nie `patchCss`. */
  tailwind: boolean
  /** Aktuálny krok (0-based). */
  step: number
  /** Výsledok kroku je zatiaľ skrytý (čaká sa na predpoveď): náhľad ostane pred zmenou. */
  gated?: boolean
  /** Bez čakania na zacielenie; zvýraznenie sa ukáže naraz so zmenou. */
  reducedMotion?: boolean
  /** Dĺžka zacielenia v ms (predvolene 600). */
  aimMs?: number
  /** Bez zacielenia a zvýraznenia (ihrisko). */
  quiet?: boolean
  /** Úpravy používateľa nad stavom kroku; `null` = stav kroku. */
  override?: PreviewOverride | null
  /** Šírka náhľadu zvolená používateľom. */
  userWidth?: number
}

/** Výsledok hooku. */
export type CssSceneState = {
  /** Riadky panelu „Čo sa zmenilo“ pre zobrazený krok (`null`, kým nie sú vypočítané). */
  changes: ChangeRows | null
  error: string | null
  /** Čo oproti stavu kroku zmenili úpravy (`null` bez úprav). */
  edited?: ChangeRows | null
  /** Posledný dokončený beh; nová hodnota znamená, že sa náhľad prekreslil. */
  drawn?: unknown
}

/** Čas na prevzatie novej šírky iframe. */
const RESIZE_MS = 80

const wait = (ms: number) =>
  ms > 0 ? new Promise<void>((r) => setTimeout(r, ms)) : Promise.resolve()

/** Zvýrazní cieľ kroku a počká; neplatný alebo chýbajúci cieľ zmenu nezastaví. */
async function aimAt(
  o: CssSceneOptions,
  client: SandboxClient,
  target: string
) {
  const aim = o.reducedMotion ? 0 : (o.aimMs ?? AIM_MS)
  const aimed = client
    .highlight(target, "target", aim || 400)
    .catch(() => 0)
  await Promise.all([aimed, wait(aim)])
}

/**
 * Vykoná jeden krok: ak náhľad nie je v stave N−1 (návrat, skok, odkaz), najprv
 * ho doň uvedie, potom zacieli, počká a aplikuje krok N. Panel tak vždy ukazuje
 * to, čo krok N pridáva oproti N−1. `shown` drží stav, ktorý je v náhľade.
 */
async function applyStep(
  o: CssSceneOptions,
  step: number,
  shown: RefObject<number | null>,
  live: () => boolean
) {
  const { client, scenario } = o
  if (shown.current !== step - 1) {
    shown.current = step - 1
    await push(o, step - 1)
    if (!live()) return null
  }
  if (!o.quiet) await aimAt(o, client, targetAt(scenario, step))
  if (!live()) return null
  const watch = watchAt(scenario, step)
  shown.current = step
  const items = await push(o, step, watch)
  if (!live()) return null
  // Ručne zadané zmeny majú prednosť pred vypočítanými.
  const manual = scenario.steps[step].changes
  return toChangeRows(manual ?? items, { watch: manual ? undefined : watch })
}

/** Nový iframe: vykreslí HTML v stave „pred krokom“ a zapamätá si ho. */
async function renderBefore(
  o: CssSceneOptions,
  step: number,
  shown: RefObject<number | null>
) {
  const { client, scenario, tailwind } = o
  const before = stateAt(o, step)
  await client.render(
    scenario.html,
    withBase(scenario.base, tailwind ? "" : before.css),
    tailwind
  )
  if (tailwind) await client.setClasses(before.map)
  if (Object.keys(before.attrs).length > 0) {
    await push(o, step)
  }
  shown.current = Math.max(step, -1)
}

/** Výsledok posledného dokončeného behu a krok, ku ktorému patrí. */
export type Drawn = CssSceneState & { step: number; tailwind: boolean }

/** Riadky iného kroku alebo záložky sa neukazujú vedľa nového vysvetlenia. */
function current(drawn: Drawn, step: number, tailwind: boolean) {
  const fresh = drawn.step === step && drawn.tailwind === tailwind
  return {
    changes: fresh ? drawn.changes : null,
    error: fresh ? drawn.error : null,
  }
}

/** Náhľad nie je v žiadnom stave kroku (boli v ňom úpravy). */
const EDITED = -2

/**
 * Riadi sandbox pre CSS scenár. Po načítaní iframe vykreslí HTML v stave
 * „pred krokom“; potom pri každom kroku zacieli na prvok, po zacielení
 * aplikuje kumulatívny stav (celé CSS alebo triedy) a z rozdielu oproti
 * predchádzajúcemu kroku vyrobí riadky panelu. Rýchle prechádzanie krokov
 * zahodí zastarané behy. Pri `gated` ostáva náhľad v stave predchádzajúceho
 * kroku. Úpravy (`override`) aplikuje `useOverride` nad hotovým krokom.
 */
export function useCssScene(options: CssSceneOptions): CssSceneState {
  const { scenario, client, ready, tailwind, step, gated, generation } = options
  const applied = gated ? step - 1 : step
  const shown = useRef<number | null>(null)
  const dirtyRef = useRef(false)
  const latest = useRef(options)
  useEffect(() => {
    latest.current = options
  })
  const empty = { changes: null, error: null, step: -1, tailwind }
  const [drawn, setDrawn] = useState<Drawn>(empty)

  useEffect(() => {
    shown.current = null
  }, [ready, generation])

  useEffect(() => {
    if (!ready) return
    let alive = true
    const live = () => alive
    const o = latest.current
    const done = (result: CssSceneState) =>
      live() && setDrawn({ ...result, step: applied, tailwind })
    if (dirtyRef.current && shown.current !== null) shown.current = EDITED
    dirtyRef.current = false
    async function run() {
      try {
        // Iframe musí prevziať šírku kroku skôr, než sa zmeria stav.
        if (o.scenario.viewport) await wait(RESIZE_MS)
        if (shown.current === null) await renderBefore(o, applied - 1, shown)
        if (!live()) return
        const changes =
          applied < 0 ? null : await applyStep(o, applied, shown, live)
        done({ changes, error: null })
      } catch (e) {
        done({ changes: null, error: (e as Error).message })
      }
    }
    void run()
    return () => {
      alive = false
    }
  }, [ready, generation, client, scenario, tailwind, applied])

  const resize = { latest, step: applied, drawn, setDrawn }
  useResizeDiff({ ...resize, userWidth: options.userWidth })

  const settled = drawn.step === applied && drawn.tailwind === tailwind
  const override = useOverride({
    latest,
    dirtyRef,
    ready: ready && settled,
    step: applied,
    drawn,
    override: options.override ?? null,
  })
  return {
    ...current(drawn, applied, tailwind),
    edited: override.edited,
    drawn: override.redrawn ?? drawn,
  }
}
