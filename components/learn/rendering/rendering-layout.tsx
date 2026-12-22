"use client"

import { useCallback, useState, type ReactNode } from "react"

import type { ChangeRow } from "@/lib/diff/style-diff"
import type { RenderingInspection } from "@/lib/rendering/inspection"
import { renderingSource, type RenderingFiles } from "@/lib/scenario/rendering"

import { ChangeLog, rowText } from "../change-log"
import { CodePanel } from "../code-panel/code-panel"
import { Explain } from "../explain"
import { Sandbox } from "../sandbox/sandbox"
import { SceneLayout } from "../scene-layout"
import { useRenderingPreview } from "./use-rendering-preview"

type Props = {
  files: RenderingFiles
  title: string
  focus: number[]
  explain: string
  watchClick?: boolean
  rows: (snapshot: RenderingInspection, previous?: RenderingInspection) => ChangeRow[]
  visual: (snapshot: RenderingInspection) => ReactNode
  question?: ReactNode
  gated?: boolean
  /** Trieda s výškou vizualizéra: miesto ostane voľné, kým sa náhľad neodmeria. */
  reserve?: string
}

/** Spája kopírovateľný zdroj s náhľadom, meraním a vysvetlením. */
export function RenderingLayout({ files, title, focus, explain, watchClick = false, rows, visual, question, gated, reserve }: Props) {
  const [picked, setPicked] = useState<RenderingFiles>()
  const pick = useCallback(() => setPicked(files), [files])
  const preview = useRenderingPreview(files, watchClick, pick)
  const reading = preview.shown
  const snapshot = reading?.snapshot
  const changes = reading ? rows(reading.snapshot, reading.previous) : []
  const lines = renderingSource(files).split("\n")
  const target = lines.findIndex((line) => line.includes('id="ukazka"'))
  const scriptStart = lines.indexOf("<script>")
  const lastLinkedLine = scriptStart < 0 ? lines.length - 1 : scriptStart - 1
  const active = picked === files ? [...new Set([target, ...focus])] : focus
  return (
    <SceneLayout
      code={
        <CodePanel
          label={`Kód: ${title}`}
          step={0}
          tabs={[{ id: "html", code: { lines, introducedAt: lines.map(() => -1), focusAt: [active] } }]}
          onLineHover={(line) => preview.highlight(line !== null && line <= lastLinkedLine)}
        />
      }
      result={
        <div className="flex min-w-0 flex-col gap-2">
          <div data-sandbox-ready={!!snapshot} className="overflow-hidden rounded-xl border bg-card">
            <Sandbox iframeRef={preview.iframeRef} srcdoc={preview.srcdoc}
              title={`Náhľad: ${title}`} className="block w-full bg-white" style={{ height: preview.height }} />
          </div>
          {preview.failed && <p role="status">Náhľad sa nepodarilo načítať.</p>}
          {snapshot ? visual(snapshot) : <div aria-hidden="true" className={reserve} />}
          {gated ? question : (
            <>
              <ChangeLog rows={changes} pending={!snapshot && !preview.failed} />
              <p className="sr-only" aria-live="polite">{changes.map(rowText).join(". ")}</p>
              <div data-rendering-explain><Explain text={explain} /></div>
              {question}
            </>
          )}
        </div>
      }
    />
  )
}
