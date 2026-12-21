"use client"

import { useState } from "react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

/** Časti CSS pravidla. */
export type RulePart =
  | "selektor"
  | "blok"
  | "deklaracia"
  | "vlastnost"
  | "hodnota"

const PARTS: { id: RulePart; label: string; text: string }[] = [
  {
    id: "selektor",
    label: "Selektor",
    text: "Určuje, ktoré prvky pravidlo vyberie.",
  },
  {
    id: "blok",
    label: "Definícia štýlu",
    text: "Zložené zátvorky so všetkými deklaráciami pravidla.",
  },
  {
    id: "deklaracia",
    label: "Deklarácia",
    text: "Dvojica vlastnosť a hodnota oddelená dvojbodkou; deklarácie oddeľuje bodkočiarka.",
  },
  {
    id: "vlastnost",
    label: "Vlastnosť",
    text: "Určuje, čo sa na vybraných prvkoch mení.",
  },
  {
    id: "hodnota",
    label: "Hodnota",
    text: "Určuje, na čo sa vlastnosť nastaví.",
  },
]

/** Props `RuleAnatomy`. */
export type RuleAnatomyProps = {
  selector: string
  declarations: readonly { prop: string; value: string }[]
}

type Mark = (part: RulePart) => {
  className: string
  onPointerEnter: () => void
  onClick: () => void
}

/** Kód pravidla rozdelený na časti, ktoré sa dajú zvýrazniť. */
function Code({ selector, declarations, mark }: RuleAnatomyProps & { mark: Mark }) {
  return (
    <pre className="overflow-x-auto font-mono text-base leading-8">
      <code>
        <span {...mark("selektor")}>{selector}</span>{" "}
        <span {...mark("blok")}>
          {"{\n"}
          {declarations.map(({ prop, value }) => (
            <span key={prop}>
              {"  "}
              <span {...mark("deklaracia")}>
                <span {...mark("vlastnost")}>{prop}</span>:{" "}
                <span {...mark("hodnota")}>{value}</span>;
              </span>
              {"\n"}
            </span>
          ))}
          {"}"}
        </span>
      </code>
    </pre>
  )
}

/**
 * Rozklad CSS pravidla: tlačidlo alebo prechod myšou nad kódom zvýrazní časť
 * pravidla a ukáže jej názov a význam.
 */
export function RuleAnatomy(props: RuleAnatomyProps) {
  const [active, setActive] = useState<RulePart>("selektor")
  const mark: Mark = (part) => ({
    className: cn(
      "rounded outline-offset-1",
      active === part && "bg-amber-200 outline-2 outline-amber-700 dark:bg-amber-900"
    ),
    onPointerEnter: () => setActive(part),
    onClick: () => setActive(part),
  })
  const shown = PARTS.find((p) => p.id === active)!
  return (
    <section
      aria-label="Časti CSS pravidla"
      className="my-4 flex flex-col gap-3 rounded-xl border bg-card p-3"
    >
      <Code {...props} mark={mark} />
      <div className="flex flex-wrap gap-2">
        {PARTS.map((p) => (
          <Button
            key={p.id}
            type="button"
            size="sm"
            variant={active === p.id ? "default" : "outline"}
            aria-pressed={active === p.id}
            onClick={() => setActive(p.id)}
          >
            {p.label}
          </Button>
        ))}
      </div>
      <p aria-live="polite" className="text-sm">
        <strong>{shown.label}:</strong> {shown.text}
      </p>
    </section>
  )
}
