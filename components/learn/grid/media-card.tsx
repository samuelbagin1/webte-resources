"use client"

import { useEffect, useRef, useState } from "react"

import {
  MEDIA_CSS,
  MEDIA_DOC,
  MEDIA_HTML,
  MEDIA_TAILWIND,
  mediaExplain,
  mediaMark,
} from "@/lib/css/grid-cards"

import { DemoCard } from "../demo-card"
import { Choice, DemoSlider } from "../demo-controls"

const DEVICES = { Mobil: 360, Tablet: 768, Desktop: 1024 } as const
type Device = keyof typeof DEVICES
const NAMES = Object.keys(DEVICES) as Device[]

/** Výška okna, do ktorej sa zmestí šesť kariet pod sebou. */
const HEIGHT = 288

/** Skutočné okno so šírkou `width`; ak je širšie než karta, celé sa zmenší. */
function Window({ width }: { width: number }) {
  const box = useRef<HTMLDivElement>(null)
  const [room, setRoom] = useState(0)

  useEffect(() => {
    const el = box.current
    if (!el) return
    const observer = new ResizeObserver(() => setRoom(el.clientWidth))
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const scale = room ? Math.min(1, room / width) : 1
  return (
    <div className="flex flex-col gap-1">
      <div
        ref={box}
        className="relative overflow-hidden"
        style={{ height: HEIGHT }}
      >
        {/* `@media` sa pýta na šírku okna, preto musí byť ukážka v iframe. */}
        <iframe
          sandbox=""
          title={`Karty v okne širokom ${width} px`}
          srcDoc={MEDIA_DOC}
          className="absolute top-0 left-0 origin-top-left rounded-lg bg-white"
          style={{
            width,
            height: HEIGHT / scale,
            transform: `scale(${scale})`,
          }}
        />
      </div>
      <p className="min-h-4 text-xs text-muted-foreground">
        {scale < 1 &&
          `Okno je zmenšené na ${Math.round(scale * 100)} %, aby sa zmestilo.`}
      </p>
    </div>
  )
}

/** Karta `@media`: tá istá stránka v okne s nastaviteľnou šírkou, platné podmienky sú v kóde zvýraznené. */
export function MediaCard() {
  const [width, setWidth] = useState<number>(DEVICES.Mobil)
  return (
    <DemoCard
      wide
      title="@media"
      gist="Pravidlá platia iba vtedy, keď okno splní podmienku."
      explain={mediaExplain(width)}
      css={MEDIA_CSS}
      html={MEDIA_HTML}
      tailwind={MEDIA_TAILWIND}
      mark={mediaMark(width)}
    >
      <div className="grid grid-cols-1 gap-4 @4xl:grid-cols-2 @4xl:gap-6">
        <Choice
          label="zariadenie"
          options={NAMES}
          value={NAMES.find((name) => DEVICES[name] === width) ?? null}
          onChange={(name) => setWidth(DEVICES[name])}
        />
        <DemoSlider
          label="Šírka okna"
          name="Šírka okna v px"
          min={320}
          max={1100}
          step={4}
          value={width}
          onChange={setWidth}
        />
      </div>
      <Window width={width} />
    </DemoCard>
  )
}
