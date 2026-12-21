"use client"

import { StepPlayer } from "@/components/learn/step-player/step-player"
import { useStep } from "@/components/learn/step-player/use-step"

const STEPS = [
  { id: "zaklad", title: "Základná karta" },
  { id: "padding", title: "Pridáme padding" },
  { id: "okraj", title: "Okraj a zaoblenie" },
  { id: "tien", title: "Tieň" },
  { id: "sirka", title: "Pevná šírka" },
  { id: "hotovo", title: "Hotová karta" },
]

function Scena() {
  const { index, step } = useStep()
  return (
    <div className="flex min-h-40 items-center justify-center rounded-xl border bg-muted/40 p-6">
      <div
        className="bg-card text-sm transition-all duration-300 motion-reduce:transition-none"
        style={{
          padding: index >= 1 ? 20 : 4,
          border:
            index >= 2
              ? "2px solid var(--color-loblolly-500)"
              : "0 solid transparent",
          borderRadius: index >= 2 ? 12 : 0,
          boxShadow: index >= 3 ? "0 8px 24px rgb(0 0 0 / 0.18)" : "none",
          width: index >= 4 ? 220 : "auto",
        }}
      >
        {step.title}
      </div>
    </div>
  )
}

/** Dočasná ukážka (spike): StepPlayer so šiestimi krokmi. Zmizne po nasadení do lekcií. */
export default function StepSpikePage() {
  return (
    <main className="mx-auto flex max-w-2xl flex-col gap-4 p-6">
      <h1 className="text-xl font-semibold">Spike: StepPlayer</h1>
      <p className="text-sm text-muted-foreground">
        Klávesy: ← → krok, medzera prehrať alebo pauza, R od začiatku.
      </p>
      <StepPlayer scene="a" steps={STEPS} label="Ukážka kroku za krokom">
        <Scena />
      </StepPlayer>
    </main>
  )
}
