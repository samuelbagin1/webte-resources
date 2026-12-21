"use client"

import type { ReactNode } from "react"

import { Sandbox } from "./sandbox/sandbox"
import { useFitPreview } from "./use-fit-preview"
import type { useScene } from "./use-scene"

/** Props náhľadu scény. */
export type PreviewProps = {
  sandbox: ReturnType<typeof useScene>["sandbox"]
  title: string
  /** Vrstva prekrytia v súradniciach iframe (zmenší sa spolu s ním). */
  layer?: ReactNode
}

/**
 * Náhľad v iframe s prekrytím. Obsah širší než panel (napr. tabuľka 600 px) sa
 * zmenší celý, aj s prekrytím, a mierka sa vypíše v rohu.
 */
export function Preview({ sandbox, title, layer }: PreviewProps) {
  const { box, avail, scale } = useFitPreview(sandbox.client)
  const zoomed =
    scale < 1
      ? {
          width: avail / scale,
          height: `${100 / scale}%`,
          transform: `scale(${scale})`,
        }
      : undefined
  return (
    <div
      ref={box}
      className="relative h-60 w-full overflow-hidden"
      data-sandbox-ready={sandbox.ready}
    >
      <div className="relative h-full w-full origin-top-left" style={zoomed}>
        <Sandbox
          iframeRef={sandbox.iframeRef}
          srcdoc={sandbox.srcdoc}
          title={`Náhľad: ${title}`}
          className="block h-full w-full rounded-lg border bg-white"
        />
        {layer}
      </div>
      {zoomed && (
        <p className="pointer-events-none absolute right-1 bottom-1 rounded border bg-background px-1 text-[11px] text-foreground">
          Zmenšené na {Math.round(scale * 100)} %
        </p>
      )}
    </div>
  )
}
