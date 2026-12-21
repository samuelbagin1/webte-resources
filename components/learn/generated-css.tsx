"use client"

import { useState } from "react"

import { Button } from "@/components/ui/button"

import { Cheatsheet } from "./cheatsheet"
import { Sandbox } from "./sandbox/sandbox"
import { useGeneratedCss } from "./use-generated-css"

/** Props `GeneratedCss`. */
export type GeneratedCssProps = {
  /** HTML s Tailwind triedami, napr. `<h1 class="text-2xl">Nadpis</h1>`. */
  html: string
}

function Output({ html }: GeneratedCssProps) {
  const { sandbox, css, error } = useGeneratedCss(html)
  return (
    <>
      <Sandbox
        iframeRef={sandbox.iframeRef}
        srcdoc={sandbox.srcdoc}
        title="Pomocný dokument na čítanie vygenerovaného CSS"
        className="pointer-events-none absolute h-px w-px opacity-0"
      />
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      {css !== null && (
        <Cheatsheet title="Vygenerované CSS">{css}</Cheatsheet>
      )}
    </>
  )
}

/**
 * Tlačidlo „Ukáž vygenerované CSS“: prečíta pravidlá, ktoré Tailwind v
 * prehliadači vytvoril pre triedy v `html`.
 */
export function GeneratedCss({ html }: GeneratedCssProps) {
  const [open, setOpen] = useState(false)
  return (
    <div className="relative my-4 flex flex-col items-start gap-2">
      <Button
        type="button"
        variant="outline"
        size="sm"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        {open ? "Skry vygenerované CSS" : "Ukáž vygenerované CSS"}
      </Button>
      {open && (
        <div className="w-full">
          <Output html={html} />
        </div>
      )}
    </div>
  )
}
