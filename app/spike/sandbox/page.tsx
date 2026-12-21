"use client"

import { Sandbox } from "@/components/learn/sandbox/sandbox"
import { Button } from "@/components/ui/button"

import { BoxNumbers, ChangeList, Panel } from "./panels"
import { useSpike } from "./use-spike"

type Spike = ReturnType<typeof useSpike>

/** Tlačidlá a pole selektora. */
function Controls({ spike }: { spike: Spike }) {
  const { actions, tailwind, selector, setSelector } = spike
  const ready = spike.sandbox.ready
  return (
    <>
      <div className="flex flex-wrap gap-2">
        <Button onClick={actions.apply} disabled={!ready}>
          Pridať padding: 20px
        </Button>
        <Button
          variant="outline"
          onClick={actions.toggleTailwind}
          aria-pressed={tailwind}
        >
          Tailwind: {tailwind ? "zapnutý" : "vypnutý"}
        </Button>
      </div>
      <div className="flex flex-wrap gap-2">
        <input
          aria-label="Selektor"
          value={selector}
          onChange={(e) => setSelector(e.target.value)}
          className="rounded-md border border-border bg-background px-2 py-1 font-mono text-sm"
        />
        <Button variant="outline" onClick={actions.search} disabled={!ready}>
          Hľadať
        </Button>
        <Button variant="outline" onClick={actions.light} disabled={!ready}>
          Zvýrazniť
        </Button>
        <Button variant="outline" onClick={actions.measure} disabled={!ready}>
          Zmerať
        </Button>
      </div>
    </>
  )
}

/** Výsledky všetkých správ. */
function Results({ state }: { state: Spike["state"] }) {
  return (
    <>
      {state.error && <p className="text-destructive">{state.error}</p>}
      <Panel title="Čo sa zmenilo">
        <ChangeList changes={state.changes} />
      </Panel>
      <Panel title="Selektor">
        <p data-testid="found" className="font-mono text-sm">
          {state.found ?? "Zatiaľ nič."}
        </p>
      </Panel>
      <Panel title="Box model">
        <BoxNumbers box={state.box} />
      </Panel>
      <Panel title="Z iframe">
        <p data-testid="clicked" className="font-mono text-sm">
          klik: {state.clicked ?? "žiadny"}
        </p>
        <p data-testid="size" className="font-mono text-sm">
          rozmer dokumentu: {state.size ?? "?"}
        </p>
      </Panel>
    </>
  )
}

/** Dočasná ukážka (spike): overuje všetky správy sandboxu. Zmizne vo fáze F1. */
export default function SandboxSpikePage() {
  const spike = useSpike()
  const { iframeRef, srcdoc } = spike.sandbox
  return (
    <main className="mx-auto flex max-w-2xl flex-col gap-4 p-6">
      <h1 className="text-2xl font-semibold text-foreground">
        Spike: sandbox iframe
      </h1>
      <Controls spike={spike} />
      <Sandbox
        iframeRef={iframeRef}
        srcdoc={srcdoc}
        title="Náhľad"
        className="h-48 w-full rounded-lg border border-border bg-card"
      />
      <Results state={spike.state} />
    </main>
  )
}
