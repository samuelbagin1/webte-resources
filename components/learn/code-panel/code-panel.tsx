"use client"

import {
  useContext,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react"

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  codeAt,
  computeLineMarks,
  copyTextAt,
  type CodeVersions,
  type LineState,
} from "@/lib/code/line-marks"
import { lineToStep } from "@/lib/code/line-to-step"
import type { CodeTabId } from "@/lib/code/tabs"
import type { HighlightLang } from "@/lib/highlight"

import { StepContext } from "../step-player/use-step"
import { TOKEN_COLORS } from "./code-block"
import { CodeLine } from "./code-line"
import { CopyButton } from "./copy-button"
import { numberLine, ToggleRow, type CodeEditing } from "./editing"
import { useCodeTab } from "./use-code-tab"
import { useFollowLines } from "./use-follow-lines"
import { useHighlightedLines } from "./use-highlighted-lines"

/** Jedna záložka panelu: id a kód s históriou krokov. */
export type CodePanelTab = {
  id: CodeTabId
  /** Vlastný názov záložky, napríklad názov súboru. */
  label?: string
  /** Dlhý kód má aj mimo rámu scény (na mobile) vlastnú posuvnú oblasť. */
  followFocus?: boolean
  code: CodeVersions
  /** Políčka a ťahateľné čísla v riadkoch. */
  edit?: CodeEditing
  /** Text tlačidla „Kopírovať“, ak sa líši od riadkov (vypnuté deklarácie). */
  copy?: string
}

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
  /** Prepojenie riadka aj s identitou záložky. */
  onTabLineHover?: (lineIndex: number | null, tab: CodeTabId) => void
  /** Ovládanie v hlavičke medzi záložkami a tlačidlom „Kopírovať“. */
  actions?: ReactNode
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
 * Panel kódu so záložkami. Má riadky finálneho kódu scény s textom platným v
 * aktuálnom kroku; riadky, ktoré ešte nepribudli, sú stlmené, nové, zmenené a
 * odstránené majú glyf `+`, `~` a `−`. Zvolená záložka sa pamätá globálne (`localStorage`).
 */
export function CodePanel({
  tabs,
  step,
  label,
  onLineClick,
  onLineHover,
  onTabLineHover,
  actions,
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
      data-slot="code-panel"
      className="overflow-hidden rounded-xl border bg-inset"
    >
      <Tabs
        value={active}
        onValueChange={(v) => select(String(v))}
        className="gap-0"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b p-2">
          <TabsList aria-label="Jazyk kódu">
            {tabs.map((t) => (
              <TabsTrigger key={t.id} value={t.id}>
                {t.label ?? TAB_LABEL[t.id]}
              </TabsTrigger>
            ))}
          </TabsList>
          {actions}
          <CopyButton text={activeTab.copy ?? copyTextAt(activeTab.code, current)} />
        </div>
        {tabs.map((t) => (
          <TabsContent key={t.id} value={t.id}>
            <CodeTabBody
              tab={t}
              step={current}
              stepCount={player?.count}
              onLineClick={(i) => {
                onLineClick?.(i)
                const target = lineToStep(t.code.jumpAt ?? t.code.introducedAt, i, player?.count)
                if (player && target !== null) player.api.goTo(target)
              }}
              onLineHover={(line) => {
                onLineHover?.(line)
                onTabLineHover?.(line, t.id)
              }}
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
 * Riadky s cieľom sú tlačidlá s roving tabindexom: v kóde je jediná zastávka
 * Tab (50 riadkov by inak bolo 50 zastávok) a medzi riadkami sa chodí šípkami.
 */
function useRovingLines(targets: readonly (number | null)[]) {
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
    const line = root.current?.querySelector<HTMLElement>(
      `[data-line="${next}"]`
    )
    const jump = line?.querySelector<HTMLElement>("[data-jump]")
    ;(jump ?? line)?.focus()
  }

  return { root, rovingLine, setRoving, onKeyDown }
}

const isChanged = ({ mark }: LineState) => mark === "new" || mark === "changed" || mark === "removed"

/** Riadky, ktoré má krok ukázať: zvýraznené od prvého po posledný, inak prvý súvislý úsek nových, zmenených alebo odstránených. */
function followedLines(focus: readonly number[] | undefined, states: readonly LineState[]) {
  if (focus?.length) return [Math.min(...focus), Math.max(...focus)]
  const first = states.findIndex(isChanged)
  if (first < 0) return []
  const after = states.findIndex((state, i) => i > first && !isChanged(state))
  return [first, (after < 0 ? states.length : after) - 1]
}

/** Riadky jednej záložky, prípadne s políčkami a ťahateľnými číslami. */
function CodeTabBody(props: BodyProps) {
  const { tab, step, stepCount, canJump, onLineClick, onLineHover } = props
  const { code, id, edit } = tab
  const lines = useMemo(() => codeAt(code, step), [code, step])
  const text = useMemo(() => lines.join("\n"), [lines])
  const states = useMemo(() => computeLineMarks(code, step), [code, step])
  const targets = lines.map((_, i) =>
    canJump ? lineToStep(code.jumpAt ?? code.introducedAt, i, stepCount) : null
  )
  const { root, rovingLine, setRoving, onKeyDown } = useRovingLines(targets)
  const tokens = useHighlightedLines(text, LANG[id], root)
  const [first, last] = followedLines(code.focusAt?.[step], states)
  useFollowLines(root, first, last)

  return (
    <div
      ref={root}
      data-code-tab={id}
      onKeyDown={onKeyDown}
      // Bez riadkov s cieľom musí byť posuvná oblasť dostupná z klávesnice.
      tabIndex={rovingLine < 0 ? 0 : undefined}
      onMouseLeave={() => onLineHover?.(null)}
      className={`relative overflow-auto py-3 font-mono text-sm leading-6 ${TOKEN_COLORS} ${tab.followFocus ? "max-h-[28rem]" : ""}`}
    >
      {lines.map((line, i) => {
        const jump = targets[i] !== null
        const row = (
          <CodeLine
            key={i}
            index={i}
            text={line}
            tokens={tokens?.[i]}
            state={states[i]}
            accent={ACCENT[id]}
            interactive={jump}
            off={edit?.refs[i]?.off}
            content={edit && numberLine(edit, i, line, tokens?.[i])}
            onMouseEnter={() => onLineHover?.(i)}
            {...(jump && {
              tabIndex: i === rovingLine ? 0 : -1,
              onClick: () => onLineClick(i),
              onFocus: () => {
                setRoving(i)
                onLineHover?.(i)
              },
              onBlur: () => onLineHover?.(null),
            })}
          />
        )
        return edit?.toggles ? (
          <ToggleRow key={i} edit={edit} index={i}>
            {row}
          </ToggleRow>
        ) : (
          row
        )
      })}
    </div>
  )
}
