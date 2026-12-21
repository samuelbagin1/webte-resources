"use client"

import { useEffect, useState } from "react"

import { Sandbox } from "@/components/learn/sandbox/sandbox"
import { useSandbox } from "@/components/learn/sandbox/use-sandbox"
import { Button } from "@/components/ui/button"
import type { Change } from "@/lib/sandbox/protocol"

const BASE_CSS = ".karta { width: 200px; background: #bac5c9; color: #111f27 }"
const PATCHED_CSS =
  ".karta { width: 200px; padding: 20px; background: #bac5c9; color: #111f27 }"

/** Dočasná ukážka (spike): overuje render, patch-css a Tailwind v sandboxe. Zmizne vo fáze F1. */
export default function SandboxSpikePage() {
  const [tailwind, setTailwind] = useState(false)
  const sandbox = useSandbox({ tailwind })
  const [changes, setChanges] = useState<Change[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const { ready, request, iframeRef, srcdoc } = sandbox

  useEffect(() => {
    if (!ready) return
    const html = tailwind
      ? `<div class="karta w-[200px] p-5">Obsah (Tailwind)</div>`
      : `<div class="karta">Obsah</div>`
    request({ type: "render", html, css: tailwind ? "" : BASE_CSS, tailwind })
      .then(() => setError(null))
      .catch((e: Error) => setError(e.message))
  }, [ready, tailwind, request])

  const apply = async () => {
    try {
      const reply = await request({
        type: "patch-css",
        css: PATCHED_CSS,
        watch: { selector: ".karta", props: ["width", "padding-left"] },
      })
      setChanges(reply.type === "changes" ? reply.items : [])
      setError(null)
    } catch (e) {
      setError((e as Error).message)
    }
  }

  return (
    <main className="mx-auto flex max-w-2xl flex-col gap-4 p-6">
      <h1 className="text-2xl font-semibold text-foreground">
        Spike: sandbox iframe
      </h1>
      <div className="flex gap-2">
        <Button onClick={apply} disabled={!ready || tailwind}>
          Pridať padding: 20px
        </Button>
        <Button
          variant="outline"
          onClick={() => setTailwind((t) => !t)}
          aria-pressed={tailwind}
        >
          Tailwind: {tailwind ? "zapnutý" : "vypnutý"}
        </Button>
      </div>
      <Sandbox
        iframeRef={iframeRef}
        srcdoc={srcdoc}
        title="Náhľad"
        className="h-48 w-full rounded-lg border border-border bg-card"
      />
      <section
        aria-live="polite"
        className="rounded-lg border border-border bg-card p-4 text-card-foreground"
      >
        <h2 className="mb-2 text-sm font-medium text-muted-foreground">
          Čo sa zmenilo
        </h2>
        {error && <p className="text-destructive">{error}</p>}
        {changes === null ? (
          <p className="text-muted-foreground">Zatiaľ nič.</p>
        ) : (
          <ul data-testid="changes" className="font-mono text-sm">
            {changes.map((c) => (
              <li key={`${c.selector}${c.prop}`}>
                {c.selector} {c.prop}: {c.before} → {c.after}
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  )
}
