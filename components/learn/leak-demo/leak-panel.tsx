"use client"

import { Button } from "@/components/ui/button"
import { LEAK_INFO, LEAK_TABS } from "@/lib/memory/leak-info"
import { leakRows } from "@/lib/memory/leak-rows"
import { leakCode, LEAK_SOURCES, MAX_RUNS, type LeakId, type LeakVariant } from "@/lib/memory/leak-sources"

import { ChangeLog } from "../change-log"
import { CodeBlock } from "../code-panel/code-block"
import { CopyButton } from "../code-panel/copy-button"
import { Explain } from "../explain"
import { summaryRow } from "../summary-row"
import { HolderPath } from "./holder-path"
import { RetainedMeter } from "./retained-meter"
import { useLeakRun } from "./use-leak-run"

/** Props jedného variantu úniku. */
export type LeakPanelProps = { leak: LeakId; variant: LeakVariant }

/** Kód variantu, tlačidlá, merač, cesta odkazov a zmeny po behu. */
export function LeakPanel({ leak, variant }: LeakPanelProps) {
  const { before, after, ready, run, reset } = useLeakRun(leak, variant)
  const code = leakCode(LEAK_SOURCES[leak][variant])
  const info = LEAK_INFO[leak][variant]
  const ran = after.runs > 0
  const full = after.runs >= MAX_RUNS
  const rows = leakRows(leak, variant, before, after)
  return (
    <div className="grid min-w-0 gap-3 md:grid-cols-2">
      <section aria-label="Kód ukážky" className="order-2 min-w-0 self-start rounded-xl border bg-muted/40 p-2 md:order-1">
        <div className="flex justify-end">
          <CopyButton text={code} />
        </div>
        <CodeBlock code={code} lang="javascript" />
      </section>
      <div className="order-1 flex min-w-0 flex-col gap-2 md:order-2">
        <div className="flex flex-wrap items-center gap-2">
          <Button size="sm" disabled={!ready || full} onClick={run}>
            Spusti 10×
          </Button>
          <Button size="sm" variant="outline" disabled={!ran} onClick={reset}>
            Vynulovať
          </Button>
          <p role="status" className="text-xs tabular-nums">
            Volania: {after.runs} z {MAX_RUNS}
            {full && ". Limit, pokračuj po vynulovaní."}
          </p>
        </div>
        <RetainedMeter value={after.retained} max={MAX_RUNS} unit={LEAK_TABS.find((t) => t.id === leak)!.unit} />
        <HolderPath path={ran ? info.path : null} />
        {ran && rows.length > 0 && <ChangeLog rows={rows.map(summaryRow)} />}
        <Explain text={info.explain} />
        <p aria-live="polite" className="sr-only">
          {ran ? `Zadržané objekty: ${after.retained}. ${rows.join("; ")}` : ""}
        </p>
      </div>
    </div>
  )
}
