"use client"

import { useCallback, useRef, useState, type MouseEvent, type RefObject } from "react"

import { Button } from "@/components/ui/button"
import { FREEZE_SOURCE, WORKER_SOURCE, type FreezeMode } from "@/lib/async/freeze-source"

import { ChangeLog } from "../change-log"
import { CodeBlock } from "../code-panel/code-block"
import { CopyButton } from "../code-panel/copy-button"
import { Explain } from "../explain"
import { FpsMeter } from "../fps-meter/fps-meter"
import { useFrames } from "../fps-meter/use-frames"
import { summaryRow } from "../summary-row"
import { useReducedMotion } from "../use-reduced-motion"
import { useFreezeRun, type FreezeRun } from "./use-freeze-run"

const MODES: { id: FreezeMode; button: string; explain: string }[] = [
  { id: "block", button: "Zablokuj na 2 s", explain: "Cyklus `while` neuvoľní Call Stack. Prehliadač nevykreslí snímku a kliknutia čakajú vo fronte; obsluhy sa spustia až po výpočte." },
  { id: "chunks", button: "Rozdeľ na kúsky (2 s práce)", explain: "Každý kúsok trvá 10 ms a ďalší je nový task. Medzi taskami prehliadač stihne kliknutia aj vykreslenie, celý výpočet však trvá dlhšie." },
  { id: "worker", button: "Web Worker (2 s práce)", explain: "Výpočet beží v inom vlákne. Hlavné vlákno iba pošle správu a neskôr prijme výsledok." },
]

type Clicks = { total: number; during: number; wait: number }
const NO_CLICKS: Clicks = { total: 0, during: 0, wait: 0 }

/** Klik patrí behu, ak vznikol počas výpočtu, aj keď sa vybavil až po ňom. */
function addClick(clicks: Clicks, at: number, run: FreezeRun | null): Clicks {
  const during = !!run && at >= run.start && at <= (run.end ?? Infinity)
  return {
    total: clicks.total + 1,
    during: clicks.during + (during ? 1 : 0),
    wait: during ? Math.max(clicks.wait, performance.now() - at) : clicks.wait,
  }
}

function rows(run: FreezeRun, longest: number, clicks: Clicks) {
  const waited = clicks.during ? `, najdlhšie čakanie ${Math.round(clicks.wait)} ms` : ""
  return [
    `najdlhší rozostup snímok: ${Math.round(longest)} ms`,
    ...(clicks.during ? [`kliky počas výpočtu: ${clicks.during}${waited}`] : []),
    `výpočet: hotový po ${Math.round(run.end! - run.start)} ms`,
  ].map(summaryRow)
}

/** Spinner kreslený cez `requestAnimationFrame`; pri obmedzenom pohybe číslo snímky. */
function useSpinner(ref: RefObject<HTMLSpanElement | null>, reduced: boolean) {
  const count = useRef(0)
  return useCallback(
    (now: number) => {
      const el = ref.current
      if (!el) return
      if (reduced) el.textContent = String(++count.current)
      else el.style.transform = `rotate(${(now * 0.36) % 360}deg)`
    },
    [ref, reduced]
  )
}

function Code({ mode }: { mode: FreezeMode }) {
  const files = mode === "worker" ? [["main.js", FREEZE_SOURCE.worker], ["worker.js", WORKER_SOURCE]] : [["main.js", FREEZE_SOURCE[mode]]]
  return (
    <div className="order-2 flex min-w-0 flex-col gap-2 md:order-1">
      {files.map(([name, source]) => (
        <section key={name} aria-label={`Kód: ${name}`} className="min-w-0 rounded-xl border bg-muted/40 p-2">
          <div className="flex items-center justify-between gap-2">
            <h4 className="font-mono text-xs">{name}</h4>
            <CopyButton text={source} />
          </div>
          <CodeBlock code={source} lang="javascript" />
        </section>
      ))}
    </div>
  )
}

/**
 * Skutočný výpočet na hlavnom vlákne tejto stránky: spinner, počítadlo klikov
 * a merač FPS. Panel zobrazuje zdroj, ktorý sa naozaj spúšťa.
 */
export function FreezeDemo() {
  const [mode, setMode] = useState<FreezeMode>("block")
  const [clicks, setClicks] = useState(NO_CLICKS)
  const { run, running, start } = useFreezeRun()
  const reduced = useReducedMotion()
  const spinner = useRef<HTMLSpanElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const frames = useFrames(stage, useSpinner(spinner, reduced))

  function launch(next: FreezeMode) {
    setMode(next)
    setClicks((c) => ({ ...NO_CLICKS, total: c.total }))
    frames.reset()
    start(next)
  }
  const count = (event: MouseEvent) => {
    const at = event.timeStamp
    setClicks((c) => addClick(c, at, run))
  }
  const status = running ? "Výpočet beží." : run ? "Výpočet skončil." : "Výpočet ešte nebežal."

  return (
    <section aria-label="Zamrznuté vlákno" className="my-6 grid min-w-0 gap-3 md:grid-cols-2">
      <Code mode={mode} />
      <div ref={stage} className="order-1 flex min-w-0 flex-col gap-2 md:order-2">
        <div className="flex flex-wrap gap-2">
          {MODES.map((m) => (
            <Button key={m.id} size="sm" variant={m.id === mode ? "default" : "outline"} aria-pressed={m.id === mode} disabled={running} onClick={() => launch(m.id)}>
              {m.button}
            </Button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-3 rounded-lg border bg-card p-2">
          <span
            ref={spinner}
            aria-hidden
            data-spinner={reduced ? "number" : "rotate"}
            className={reduced ? "inline-block min-w-16 font-mono text-xl tabular-nums" : "inline-block size-10 rounded-full border-4 border-muted border-t-foreground"}
          >
            {reduced ? "0" : null}
          </span>
          <Button variant="outline" onClick={count}>
            Klikni počas výpočtu
          </Button>
          <p className="text-sm tabular-nums">Kliky: {clicks.total}</p>
        </div>
        <p role="status" className="text-sm font-medium">{status}</p>
        <FpsMeter samples={frames.samples} longest={frames.longest} paused={frames.paused} />
        {run?.end !== undefined && <ChangeLog rows={rows(run, frames.longest, clicks)} />}
        <Explain text={MODES.find((m) => m.id === mode)!.explain} />
      </div>
    </section>
  )
}
