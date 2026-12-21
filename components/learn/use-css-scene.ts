"use client"

import { useEffect, useRef, useState, type RefObject } from "react"

import { toChangeRows, type ChangeRows } from "@/lib/diff/style-diff"
import type { SandboxClient } from "@/lib/sandbox/client"
import {
  classesAt,
  cssAt,
  targetAt,
  watchAt,
  type CssScenario,
  type Watch,
} from "@/lib/scenario/css"
import { tailwindClassMap } from "@/lib/scenario/tailwind-map"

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
}

/** Výsledok hooku. */
export type CssSceneState = {
  /** Riadky panelu „Čo sa zmenilo“ pre zobrazený krok (`null`, kým nie sú vypočítané). */
  changes: ChangeRows | null
  error: string | null
  /** Posledné vykreslené riadky; nová hodnota znamená, že sa náhľad prekreslil. */
  drawn?: ChangeRows | null
}

const wait = (ms: number) =>
  ms > 0 ? new Promise<void>((r) => setTimeout(r, ms)) : Promise.resolve()

/** Východiskové CSS scenára pred CSS krokov (ak ho scenár má). */
function withBase(base: string | undefined, css: string): string {
  return base ? `${base}\n${css}` : css
}

function stateAt(o: CssSceneOptions, step: number) {
  const { scenario, tailwind } = o
  const last = scenario.steps.length - 1
  const touched = Object.keys(classesAt(scenario, last))
  const classes = step < 0 ? {} : classesAt(scenario, step)
  return {
    css: step < 0 ? "" : cssAt(scenario, step),
    map: tailwindClassMap(scenario.html, classes, touched),
    tailwind,
  }
}

/** Pošle do náhľadu stav po kroku `step` (−1 = pred prvým krokom). */
function push(o: CssSceneOptions, step: number, watch?: Watch) {
  const { css, map } = stateAt(o, step)
  return o.tailwind
    ? o.client.setClasses(map, watch)
    : o.client.patchCss(withBase(o.scenario.base, css), watch)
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
  const aim = o.reducedMotion ? 0 : (o.aimMs ?? AIM_MS)
  // Neplatný alebo chýbajúci cieľ zmenu nezastaví.
  const aimed = client
    .highlight(targetAt(scenario, step), "target", aim || 400)
    .catch(() => 0)
  await Promise.all([aimed, wait(aim)])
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
  shown.current = Math.max(step, -1)
}

/** Výsledok posledného dokončeného behu a krok, ku ktorému patrí. */
type Drawn = CssSceneState & { step: number; tailwind: boolean }

/** Riadky iného kroku alebo záložky sa neukazujú vedľa nového vysvetlenia. */
function current(drawn: Drawn, step: number, tailwind: boolean) {
  const fresh = drawn.step === step && drawn.tailwind === tailwind
  return {
    changes: fresh ? drawn.changes : null,
    error: fresh ? drawn.error : null,
    drawn: drawn.changes,
  }
}

/**
 * Riadi sandbox pre CSS scenár. Po načítaní iframe vykreslí HTML v stave
 * „pred krokom“; potom pri každom kroku zacieli na prvok, po zacielení
 * aplikuje kumulatívny stav (celé CSS alebo triedy) a z rozdielu oproti
 * predchádzajúcemu kroku vyrobí riadky panelu. Rýchle prechádzanie krokov
 * zahodí zastarané behy. Pri `gated` ostáva náhľad v stave predchádzajúceho kroku.
 */
export function useCssScene(options: CssSceneOptions): CssSceneState {
  const { scenario, client, ready, tailwind, step, gated, generation } = options
  const applied = gated ? step - 1 : step
  const shown = useRef<number | null>(null)
  const latest = useRef(options)
  useEffect(() => {
    latest.current = options
  })
  const [drawn, setDrawn] = useState<Drawn>({
    changes: null,
    error: null,
    step: -1,
    tailwind,
  })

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
    async function run() {
      try {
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

  return current(drawn, applied, tailwind)
}
