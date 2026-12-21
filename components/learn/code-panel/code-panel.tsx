"use client"

import {
  useContext,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from "react"

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { computeLineMarks, type CodeVersions } from "@/lib/code/line-marks"
import { lineToStep } from "@/lib/code/line-to-step"
import type { CodeTabId } from "@/lib/code/tabs"
import type { HighlightLang } from "@/lib/highlight"

import { StepContext } from "../step-player/use-step"
import { TOKEN_COLORS } from "./code-block"
import { CodeLine } from "./code-line"
import { CopyButton } from "./copy-button"
import { useCodeTab } from "./use-code-tab"
import { useHighlightedLines } from "./use-highlighted-lines"

/** Jedna záložka panelu: id a kód s históriou krokov. */
export type CodePanelTab = { id: CodeTabId; code: CodeVersions }

/** Props panelu kódu. */
export type CodePanelProps = {
  /** Záložky v poradí zobrazenia (ľubovoľná kombinácia). */
  tabs: readonly CodePanelTab[]
  /** Aktuálny krok. Predvolene z `StepPlayer`, mimo neho „hotovo“. */
  step?: number
  /** Prístupný názov panelu. */
  label: string
  /** Klik na riadok. Vo `StepPlayer` panel navyše skočí na krok, v ktorom riadok pribudol. */
  onLineClick?: (lineIndex: number) => void
  /** Prechod myšou alebo fokusom na riadok; `null` pri odchode. */
  onLineHover?: (lineIndex: number | null) => void
}

const TAB_LABEL: Record<CodeTabId, string> = {
  html: "HTML",
  css: "CSS",
  tailwind: "Tailwind",
  js: "JavaScript",
  http: "HTTP",
}
const LANG: Record<CodeTabId, HighlightLang> = {
  html: "html",
  css: "css",
  tailwind: "html",
  js: "javascript",
  http: "http",
}
const ACCENT: Record<CodeTabId, string> = {
  html: "var(--html)",
  css: "var(--css)",
  tailwind: "var(--css)",
  js: "var(--js)",
  http: "var(--dom)",
}

/**
 * Panel kódu so záložkami. Ukazuje finálny kód scény; riadky, ktoré ešte
 * nepribudli, sú stlmené, nové a zmenené majú glyf `+` a `~`. Zvolená
 * záložka sa pamätá globálne (`localStorage`).
 */
export function CodePanel({
  tabs,
  step,
  label,
  onLineClick,
  onLineHover,
}: CodePanelProps) {
  const ids = tabs.map((t) => t.id)
  const [active, select] = useCodeTab(ids)
  const player = useContext(StepContext)
  if (!active) return null
  const current = step ?? player?.index ?? Infinity
  const activeTab = tabs.find((t) => t.id === active)!

  return (
    <section
      aria-label={label}
      className="overflow-hidden rounded-xl border bg-muted/40"
    >
      <Tabs
        value={active}
        onValueChange={(v) => select(String(v))}
        className="gap-0"
      >
        <div className="flex items-center justify-between gap-2 border-b p-2">
          <TabsList aria-label="Jazyk kódu">
            {tabs.map((t) => (
              <TabsTrigger key={t.id} value={t.id}>
                {TAB_LABEL[t.id]}
              </TabsTrigger>
            ))}
          </TabsList>
          <CopyButton text={activeTab.code.lines.join("\n")} />
        </div>
        {tabs.map((t) => (
          <TabsContent key={t.id} value={t.id}>
            <CodeTabBody
              tab={t}
              step={current}
              stepCount={player?.count}
              onLineClick={(i) => {
                onLineClick?.(i)
                const target = lineToStep(t.code.introducedAt, i, player?.count)
                if (player && target !== null) player.api.goTo(target)
              }}
              onLineHover={onLineHover}
              canJump={!!player || !!onLineClick}
            />
          </TabsContent>
        ))}
      </Tabs>
    </section>
  )
}

type BodyProps = {
  tab: CodePanelTab
  step: number
  stepCount?: number
  canJump: boolean
  onLineClick: (i: number) => void
  onLineHover?: (i: number | null) => void
}

/**
 * Riadky jednej záložky. Riadky s cieľom sú tlačidlá s roving tabindexom:
 * v kóde je jediná zastávka Tab (50 riadkov by inak bolo 50 zastávok) a
 * medzi riadkami sa chodí šípkami.
 */
function CodeTabBody({
  tab,
  step,
  stepCount,
  canJump,
  onLineClick,
  onLineHover,
}: BodyProps) {
  const { code, id } = tab
  const text = useMemo(() => code.lines.join("\n"), [code.lines])
  const tokens = useHighlightedLines(text, LANG[id])
  const states = useMemo(() => computeLineMarks(code, step), [code, step])
  const targets = code.lines.map((_, i) =>
    canJump ? lineToStep(code.introducedAt, i, stepCount) : null
  )
  const stops = targets.flatMap((t, i) => (t === null ? [] : [i]))
  const [roving, setRoving] = useState(0)
  const rovingLine = stops.includes(roving) ? roving : (stops[0] ?? -1)
  const root = useRef<HTMLDivElement>(null)

  function onKeyDown(e: KeyboardEvent) {
    const move = { ArrowDown: 1, ArrowUp: -1 }[e.key]
    const edge = { Home: stops[0], End: stops[stops.length - 1] }[e.key]
    const pos = stops.indexOf(rovingLine)
    const next = edge ?? stops[pos + (move ?? 0)]
    if ((move === undefined && edge === undefined) || next === undefined) return
    e.preventDefault()
    setRoving(next)
    root.current?.querySelector<HTMLElement>(`[data-line="${next}"]`)?.focus()
  }

  return (
    <div
      ref={root}
      onKeyDown={onKeyDown}
      onMouseLeave={() => onLineHover?.(null)}
      className={`overflow-x-auto py-3 font-mono text-sm leading-6 ${TOKEN_COLORS}`}
    >
      {code.lines.map((line, i) => (
        <CodeLine
          key={i}
          index={i}
          text={line}
          tokens={tokens?.[i]}
          state={states[i]}
          accent={ACCENT[id]}
          interactive={targets[i] !== null}
          tabIndex={targets[i] === null ? undefined : i === rovingLine ? 0 : -1}
          onClick={targets[i] === null ? undefined : () => onLineClick(i)}
          onFocus={() => {
            setRoving(i)
            onLineHover?.(i)
          }}
          onBlur={() => onLineHover?.(null)}
          onMouseEnter={() => onLineHover?.(i)}
        />
      ))}
    </div>
  )
}
