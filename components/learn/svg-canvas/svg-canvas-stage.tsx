"use client"

import { useEffect, useRef, useState } from "react"

import { Button } from "@/components/ui/button"

import { clickAt, mount } from "./mount"

/** Props dvoch plôch. */
export type SvgCanvasStageProps = {
  /** HTML s `<svg>` a `<canvas>`. */
  html: string
  /** Kód, ktorý sa nad nimi vykoná. */
  code: string
  /** Kód už pridal poslucháčov kliknutia. */
  clickable?: boolean
}

/** Výsledok kliknutí: tlačidlá pre klávesnicu a výpisy poslucháčov. */
function Clicks({ log, onClick }: { log: string[]; onClick: (x: number, y: number) => void }) {
  return (
    <div className="flex flex-col items-center gap-1">
      <div className="flex flex-wrap justify-center gap-2">
        <Button type="button" size="xs" variant="outline" onClick={() => onClick(140, 60)}>
          Klikni na (140, 60)
        </Button>
        <Button type="button" size="xs" variant="outline" onClick={() => onClick(20, 20)}>
          Klikni na (20, 20)
        </Button>
      </div>
      <p aria-live="polite" data-slot="click-log" className="min-h-4 text-center font-mono text-xs">
        {log.length ? log.join(" · ") : "Zatiaľ žiadny výpis."}
      </p>
    </div>
  )
}

/**
 * Ten istý kruh v SVG a na canvase. Plochy sa skutočne vytvoria a zobrazený kód
 * sa nad nimi vykoná; pod nimi je, čo z nich vidí DOM. Rodič dáva `key={code}`,
 * takže výpisy patria vždy jednému kroku.
 */
export function SvgCanvasStage({ html, code, clickable }: SvgCanvasStageProps) {
  const host = useRef<HTMLDivElement>(null)
  const view = useRef<HTMLParagraphElement>(null)
  const [log, setLog] = useState<string[]>([])

  useEffect(() => {
    const dom = mount(host.current!, html, code, (text) => setLog((old) => [...old, text]))
    const circles = dom.circles.map((x) => `circle cx=${x}`).join(", ")
    view.current!.textContent = `DOM: svg → ${circles} · canvas → ${dom.canvasChildren} prvkov`
  }, [html, code])

  function click(x: number, y: number) {
    setLog([])
    clickAt(host.current!, x, y)
    // Bez zásahu poslucháči nič nevypíšu; správu nahradí prípadný výpis.
    setLog((old) => (old.length ? old : [`(${x}, ${y}): bez výpisu`]))
  }

  return (
    <div data-slot="svg-canvas" className="flex min-w-0 flex-col items-center gap-2">
      <div ref={host} className="flex flex-wrap justify-center gap-3" />
      <p ref={view} data-slot="dom-view" className="text-center font-mono text-xs wrap-anywhere" />
      {clickable && <Clicks log={log} onClick={click} />}
    </div>
  )
}
