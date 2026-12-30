"use client"

import { annotateRules, type RuleNote } from "@/lib/css/annotate-rules"

import { Cheatsheet } from "./cheatsheet"
import { Sandbox } from "./sandbox/sandbox"
import { useGeneratedCss } from "./use-generated-css"

/** Props `GeneratedCss`. */
export type GeneratedCssProps = {
  /** HTML s Tailwind triedami, napr. `<h1 class="text-2xl">Nadpis</h1>`. */
  html: string
  /** Pravidlá, ktoré sa vo vygenerovanom CSS zvýraznia a dostanú komentár. */
  notes?: readonly RuleNote[]
}

const NONE: readonly RuleNote[] = []

/**
 * HTML s Tailwind triedami a jeho výsledok, vedľa nich pravidlá, ktoré Tailwind
 * v prehliadači vytvoril (v poradí, v akom sú v štýlovom hárku).
 */
export function GeneratedCss({ html, notes = NONE }: GeneratedCssProps) {
  const { sandbox, css, error } = useGeneratedCss(html)
  const { code, marked } = annotateRules(css ?? "", notes)
  return (
    <div data-slot="generated-css" className="my-4 grid gap-3 md:grid-cols-2 md:items-start">
      <div className="flex min-w-0 flex-col gap-3">
        <Cheatsheet title="HTML" lang="html">
          {html}
        </Cheatsheet>
        <Sandbox
          iframeRef={sandbox.iframeRef}
          srcdoc={sandbox.srcdoc}
          title="Výsledok HTML s Tailwind triedami"
          className="h-26 w-full rounded-lg border bg-white"
        />
      </div>
      <div className="min-w-0">
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        {css === null ? (
          !error && <p className="text-sm text-muted-foreground">Tailwind vytvára CSS…</p>
        ) : (
          <Cheatsheet title="Vygenerované CSS" marked={marked}>
            {code}
          </Cheatsheet>
        )}
      </div>
    </div>
  )
}
