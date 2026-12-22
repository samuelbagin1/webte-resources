/**
 * Spustí zdroj úniku v danom okne (skrytý iframe), takže globálna premenná,
 * poslucháče, intervaly ani prvky nevzniknú na stránke webu.
 */

import { runSource } from "@/lib/async/run-source"

import { probeWindow } from "./leak-probe"
import { MAX_RUNS, RUNS_PER_LOOP, type LeakId, type LeakSource } from "./leak-sources"

/** Hodnoty z inštrumentácie po poslednom behu. */
export interface LeakCounts {
  runs: number
  /** Objekty, ktoré drží referencia sledovaná ukážkou. */
  retained: number
  /** Volania `addEventListener`, `setInterval` a `clearInterval`. */
  added: number
  /** Registrácie zrušené cez `AbortSignal`. */
  dropped: number
  started: number
  stopped: number
  /** Obsluhy vykonané pri jednej udalosti `resize`. */
  handlers: number
}

/** Stav pred prvým behom. */
export const NO_COUNTS: LeakCounts = { runs: 0, retained: 0, added: 0, dropped: 0, started: 0, stopped: 0, handlers: 0 }

/** Jedno okno s načítaným `setup`. */
export function createLeakRun(target: Window & typeof globalThis, leak: LeakId, source: LeakSource) {
  const probe = probeWindow(target)
  const returns = `{ run: ${source.fn}, held: () => ${source.held ?? "[]"} }`
  const loaded = runSource<{ run: () => void; held: () => Node[] }>(
    source.setup, {}, returns, target.Function
  )
  let runs = 0

  const retained = () => {
    if (leak === "listener") return probe.listeners()
    if (leak === "interval") return probe.intervals()
    if (leak === "detached") return loaded.held().filter((node) => !node.isConnected).length
    return Object.hasOwn(target, "data") ? 1 : 0
  }

  return {
    /** Vykoná `loop`, kým počet volaní nedosiahne hornú hranicu. */
    step(): LeakCounts {
      if (runs < MAX_RUNS) {
        runSource(source.loop, { [source.fn]: loaded.run }, "", target.Function)
        runs += RUNS_PER_LOOP
      }
      const { added, dropped, started, stopped } = probe.totals
      const handlers = leak === "listener" ? probe.resize() : 0
      return { runs, retained: retained(), added, dropped, started, stopped, handlers }
    },
    dispose: probe.dispose,
  }
}
