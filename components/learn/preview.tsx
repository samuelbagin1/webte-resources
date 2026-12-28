"use client"

import type { CSSProperties, ReactNode } from "react"

import { Sandbox } from "./sandbox/sandbox"
import { useFitPreview } from "./use-fit-preview"
import type { useScene } from "./use-scene"
import type { Viewport } from "./use-viewport"
import { ViewportControls } from "./viewport-controls"

/** Props náhľadu scény. */
export type PreviewProps = {
  sandbox: ReturnType<typeof useScene>["sandbox"]
  title: string
  /** Vrstva prekrytia v súradniciach iframe (zmenší sa spolu s ním). */
  layer?: ReactNode
  /** Nastaviteľná šírka; bez `options` sa ovládanie neukáže. */
  viewport: Viewport
  /** Podmienky `@media` zobrazeného CSS. */
  queries: readonly string[]
}

/** Zmenšenie iframe: pevná šírka (+ okraj) alebo obsah širší než panel. */
function zoom(
  { width, screen }: Viewport,
  avail: number,
  fit: number
): { scale: number; style?: CSSProperties } {
  const shown = (scale: number, w: number) => ({
    scale,
    style: {
      width: w,
      height: `${100 / scale}%`,
      transform: scale < 1 ? `scale(${scale})` : undefined,
    },
  })
  if (width === undefined) {
    return fit < 1 ? shown(fit, avail / fit) : { scale: 1 }
  }
  const room = Math.min(avail || width + 2, screen ? screen + 2 : Infinity)
  return shown(Math.min(1, room / (width + 2)), width + 2)
}

/**
 * Náhľad v iframe s prekrytím. Obsah širší než panel (napr. tabuľka 600 px) sa
 * zmenší celý, aj s prekrytím, a mierka sa vypíše v rohu. Pri nastaviteľnej
 * šírke má iframe zvolený viewport a zmenší sa, ak sa do panela nezmestí.
 */
export function Preview(props: PreviewProps) {
  const { sandbox, title, layer, viewport, queries } = props
  const { box, avail, scale: fit } = useFitPreview(sandbox.client)
  const { scale, style } = zoom(viewport, avail, fit)
  const { options, width, userWidth } = viewport
  return (
    <>
      {options && (
        <ViewportControls
          viewport={options}
          width={width ?? Math.max(0, avail - 2)}
          fixed={width !== undefined}
          changed={userWidth !== undefined}
          onChange={viewport.choose}
          queries={queries}
        />
      )}
      <div
        ref={box}
        className="relative min-h-60 w-full flex-1 shrink-0 overflow-hidden"
        style={options?.height ? { height: options.height, flex: "none" } : undefined}
        data-sandbox-ready={sandbox.ready}
      >
        {/* Absolútne: percentuálna výška sa v pružnom boxe bez pevnej výšky nerozpočíta. */}
        <div className="absolute top-0 left-0 h-full w-full origin-top-left" style={style}>
          <Sandbox
            iframeRef={sandbox.iframeRef}
            srcdoc={sandbox.srcdoc}
            title={`Náhľad: ${title}`}
            className="block h-full w-full rounded-lg border bg-white"
          />
          {layer}
        </div>
        {scale < 1 && (
          <p className="pointer-events-none absolute right-1 bottom-1 rounded border bg-background px-1 text-[11px] text-foreground">
            Zmenšené na {Math.round(scale * 100)} %
          </p>
        )}
      </div>
    </>
  )
}
