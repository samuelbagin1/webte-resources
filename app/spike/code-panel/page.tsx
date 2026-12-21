"use client"

import {
  CodePanel,
  type CodePanelTab,
} from "@/components/learn/code-panel/code-panel"
import { StepPlayer } from "@/components/learn/step-player/step-player"
import { useStep } from "@/components/learn/step-player/use-step"

const STEPS = [
  { id: "zaklad", title: "Prázdna karta" },
  { id: "sirka", title: "Šírka" },
  { id: "padding", title: "Padding" },
  { id: "okraj", title: "Okraj" },
  { id: "margin", title: "Margin" },
  { id: "radius", title: "Zaoblenie" },
]

const TABS: CodePanelTab[] = [
  {
    id: "css",
    code: {
      lines: [
        ".karta {",
        "  width: 240px;",
        "  padding: 16px;",
        "  border: 2px solid #6b7980;",
        "  margin: 24px;",
        "  border-radius: 12px;",
        "}",
      ],
      introducedAt: [0, 1, 2, 3, 4, 5, 0],
      changedAt: [[], [], [], [], [], [], []],
      focusAt: [[0], [1], [2], [3], [4], [5]],
    },
  },
  {
    id: "tailwind",
    code: {
      lines: [
        '<div class="',
        "  w-60",
        "  p-4",
        "  border-2 border-zinc-500",
        "  m-6",
        "  rounded-xl",
        '">',
      ],
      introducedAt: [0, 1, 2, 3, 4, 5, 0],
      focusAt: [[0], [1], [2], [3], [4], [5]],
    },
  },
]

function Scena() {
  const { index } = useStep()
  return (
    <div className="flex min-h-48 items-center justify-center rounded-xl border bg-muted/40">
      <div
        className="bg-card text-sm transition-all duration-300 motion-reduce:transition-none"
        style={{
          width: index >= 1 ? 240 : "auto",
          padding: index >= 2 ? 16 : 0,
          border:
            index >= 3
              ? "2px solid var(--color-loblolly-500)"
              : "0 solid transparent",
          margin: index >= 4 ? 24 : 0,
          borderRadius: index >= 5 ? 12 : 0,
        }}
      >
        Karta
      </div>
    </div>
  )
}

/** Dočasná ukážka (spike): CodePanel s CSS a Tailwind záložkou prepojený na StepPlayer. */
export default function CodePanelSpikePage() {
  return (
    <main className="mx-auto flex max-w-2xl flex-col gap-4 p-6">
      <h1 className="text-xl font-semibold">Spike: CodePanel</h1>
      <p className="text-sm text-muted-foreground">
        Klik na riadok skočí na krok, v ktorom pribudol. Medzi riadkami sa chodí
        šípkami.
      </p>
      <StepPlayer scene="karta" steps={STEPS} label="Karta krok za krokom">
        <Scena />
        <CodePanel tabs={TABS} label="Kód karty" />
      </StepPlayer>
    </main>
  )
}
