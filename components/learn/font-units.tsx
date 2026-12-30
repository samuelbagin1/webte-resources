"use client"

import { useState } from "react"

import { Slider } from "@/components/ui/slider"
import { fontUnits, ROOT_PX } from "@/lib/css/font-units"

/** Písmo rodiča v ukážke; iné než koreň, aby sa `em` a `rem` líšili. */
const PARENT_PX = 20
const MIN = 12
const MAX = 48

function Unit({ name, value, note }: { name: string; value: string; note: string }) {
  return (
    <div className="flex min-w-0 flex-col gap-1 rounded-lg border p-3">
      <dt className="text-xs text-muted-foreground">{name}</dt>
      <dd className="font-mono text-lg tabular-nums">{value}</dd>
      <dd className="text-xs text-muted-foreground">{note}</dd>
    </div>
  )
}

/** Jeden posuvník a jeden text: tá istá veľkosť v px, rem, em a v Tailwinde. */
export function FontUnits() {
  const [px, setPx] = useState(24)
  const { rem, em, tailwind, exact } = fontUnits(px, PARENT_PX)

  return (
    <section
      aria-label="Prepočet veľkosti písma"
      data-slot="font-units"
      className="@container my-4 flex flex-col gap-4 rounded-xl border bg-card p-4"
    >
      <div className="flex flex-col gap-2 text-sm">
        <span className="flex justify-between gap-2">
          <span>Veľkosť textu</span>
          <span className="font-mono tabular-nums">{px}px</span>
        </span>
        <Slider
          value={[px]}
          min={MIN}
          max={MAX}
          aria-label="Veľkosť textu v px"
          onValueChange={(next) => setPx(Array.isArray(next) ? next[0] : next)}
        />
      </div>
      <div className="flex h-24 items-center overflow-hidden rounded-lg border bg-white px-4 text-black">
        <span data-testid="font-sample" className="leading-none whitespace-nowrap" style={{ fontSize: px }}>
          Ukážkový text
        </span>
      </div>
      <dl className="grid grid-cols-1 gap-2 @sm:grid-cols-2 @3xl:grid-cols-4">
        <Unit name="px" value={`${px}px`} note="pevná veľkosť" />
        <Unit name="rem" value={`${rem}rem`} note={`${px} ÷ ${ROOT_PX} (písmo koreňa html)`} />
        <Unit name="em" value={`${em}em`} note={`${px} ÷ ${PARENT_PX} (písmo rodiča v ukážke)`} />
        <Unit
          name="Tailwind"
          value={`${exact ? "" : "≈ "}${tailwind.name}`}
          note={exact ? `presne ${px} px` : `trieda má ${tailwind.px} px, presne: text-[${px}px]`}
        />
      </dl>
    </section>
  )
}
