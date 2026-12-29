"use client"

import { CheckIcon, PlayIcon } from "lucide-react"
import { useCallback, useRef, useState, type RefObject } from "react"

import { Button } from "@/components/ui/button"
import { CLICK_ID, FREEZE_SOURCE, WORKER_SOURCE, type FreezeMode } from "@/lib/async/freeze-source"

import { CodeBlock } from "../code-panel/code-block"
import { CopyButton } from "../code-panel/copy-button"
import { Explain } from "../explain"
import { RunConsole } from "../run-console"
import { useReducedMotion } from "../use-reduced-motion"
import { FreezeTable } from "./freeze-table"
import { useFrameGaps, type FrameListener } from "./use-frame-gaps"
import { useFreezeResults } from "./use-freeze-results"

const MODES: { id: FreezeMode; label: string; explain: string }[] = [
  { id: "block", label: "Naraz", explain: "Cyklus `while` neuvoľní Call Stack: prehliadač nevykreslí snímku a kliknutia čakajú vo fronte. V konzole je preto `hotovo` skôr než `klik`, aj keď klikáš počas výpočtu." },
  { id: "chunks", label: "Po kúskoch", explain: "Každý kúsok trvá 10 ms a ďalší je nový task. Medzi taskami prehliadač stihne kliknutia aj vykreslenie, preto je `klik` v konzole pred `hotovo`. Celý výpočet však trvá dlhšie." },
  { id: "worker", label: "Web Worker", explain: "Výpočet beží v inom vlákne. Hlavné vlákno iba pošle správu a neskôr prijme výsledok, preto sa `klik` vypíše hneď." },
]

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
            <h3 className="font-mono text-xs">{name}</h3>
            <CopyButton text={source} />
          </div>
          <CodeBlock code={source} lang="javascript" />
        </section>
      ))}
    </div>
  )
}

type ModePickerProps = { mode: FreezeMode; disabled: boolean; choose: (mode: FreezeMode) => void }

function ModePicker({ mode, disabled, choose }: ModePickerProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <p id="freeze-mode" className="text-xs font-medium text-muted-foreground">Ako spustiť ten istý 2 s výpočet</p>
      <div role="group" aria-labelledby="freeze-mode" className="flex flex-wrap gap-2">
        {MODES.map(({ id, label }) => (
          <Button key={id} size="sm" variant={id === mode ? "secondary" : "outline"} aria-pressed={id === mode} disabled={disabled} onClick={() => choose(id)}>
            {id === mode && <CheckIcon data-icon="inline-start" />}
            {label}
          </Button>
        ))}
      </div>
    </div>
  )
}

/**
 * Skutočný výpočet na hlavnom vlákne tejto stránky, spustený tromi spôsobmi.
 * Panel zobrazuje zdroj, ktorý sa naozaj spúšťa; tabuľka drží výsledky na porovnanie.
 */
export function FreezeDemo() {
  const [mode, setMode] = useState<FreezeMode>("block")
  const { results, running, log, clear, launch, click, measure } = useFreezeResults()
  const reduced = useReducedMotion()
  const spinner = useRef<HTMLSpanElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const spin = useSpinner(spinner, reduced)
  const onFrame = useCallback<FrameListener>((now, gap) => {
    spin(now)
    measure(now, gap)
  }, [spin, measure])
  useFrameGaps(stage, onFrame)
  const result = results[mode]

  function choose(next: FreezeMode) {
    if (next === mode) return
    clear()
    setMode(next)
  }
  const status = running ? "Výpočet beží, klikaj." : result ? "Výpočet skončil." : "Výpočet ešte nebežal."

  return (
    <section aria-label="Prečo stránka zamrzne" className="my-6 grid min-w-0 gap-3 md:grid-cols-2">
      <Code mode={mode} />
      <div ref={stage} className="order-1 flex min-w-0 flex-col gap-3 md:order-2">
        <ModePicker mode={mode} disabled={running} choose={choose} />
        <div className="flex flex-wrap items-center gap-3">
          <Button disabled={running} onClick={() => launch(mode)}>
            <PlayIcon data-icon="inline-start" />
            Spusti výpočet
          </Button>
          <p role="status" className="text-sm font-medium">{status}</p>
        </div>
        <div className="grid grid-cols-2 gap-3 rounded-lg border bg-card p-3">
          <div className="flex flex-col items-start gap-2">
            <p className="text-xs text-muted-foreground">Vykresľovanie: točí sa?</p>
            <span
              ref={spinner}
              aria-hidden
              data-spinner={reduced ? "number" : "rotate"}
              className={reduced ? "inline-block min-w-16 font-mono text-xl tabular-nums" : "inline-block size-10 rounded-full border-4 border-muted border-t-foreground"}
            >
              {reduced ? "0" : null}
            </span>
          </div>
          <div className="flex flex-col items-start gap-2">
            <p className="text-xs text-muted-foreground">Udalosti: reaguje?</p>
            <Button id={CLICK_ID} variant="outline" onClick={(event) => click(event.timeStamp)}>
              Klikni sem
            </Button>
            <p className="text-sm tabular-nums">Kliky počas výpočtu: {result?.clicks ?? 0}</p>
          </div>
        </div>
        <RunConsole lines={log} />
        <FreezeTable modes={MODES} results={results} />
        <Explain text={MODES.find((m) => m.id === mode)!.explain} />
      </div>
    </section>
  )
}
