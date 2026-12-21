"use client"

import type { CSSProperties, HTMLAttributes } from "react"

import type { LineState } from "@/lib/code/line-marks"
import type { HighlightLine } from "@/lib/highlight"
import { cn } from "@/lib/utils"

import { CodeLineContent } from "./code-block"

const GLYPH = { new: "+", changed: "~", dim: "", plain: "" } as const
const LABEL = {
  new: "Nový riadok",
  changed: "Zmenený riadok",
  dim: "Pribudne neskôr",
  plain: "",
} as const

type CodeLineProps = {
  index: number
  text: string
  tokens?: HighlightLine
  state: LineState
  /** Farba konceptu (CSS premenná) pre ľavý okraj zvýrazneného riadku. */
  accent: string
  /** Či riadok vie skočiť na krok. Nepoužiteľný riadok nie je tlačidlo. */
  interactive: boolean
} & Omit<HTMLAttributes<HTMLElement>, "children">

/** Triedy riadku podľa stavu; pozadie a okraj nikdy nie sú jediný nosič informácie. */
function lineClasses({ mark, focus }: LineState, interactive: boolean) {
  return cn(
    "grid w-full grid-cols-[1.25rem_2.5rem_1fr] border-l-2 text-left whitespace-pre",
    mark === "new" && "bg-diff-added",
    mark === "changed" && "bg-diff-changed",
    // Stlmené riadky sú jednofarebné `muted-foreground` (kontrast aspoň 4,5 : 1), nie priehľadné.
    mark === "dim" && "[&_span]:text-muted-foreground!",
    focus ? "border-(--accent)" : "border-transparent",
    interactive &&
      "cursor-pointer hover:bg-foreground/5 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
  )
}

/** Obsah riadku: glyf, číslo a kód so skrytým popisom stavu pre čítače obrazovky. */
function LineBody({
  index,
  text,
  tokens,
  state: { mark, focus },
}: Pick<CodeLineProps, "index" | "text" | "tokens" | "state">) {
  const label = `${focus ? "Zvýraznený riadok. " : ""}${LABEL[mark]}`
  return (
    <>
      <span aria-hidden className="text-center text-muted-foreground">
        {GLYPH[mark] || (focus ? "▶" : "")}
      </span>
      <span
        aria-hidden
        className="pr-3 text-right text-muted-foreground select-none"
      >
        {index + 1}
      </span>
      <span className="min-w-0">
        {label && <span className="sr-only">{label}: </span>}
        <CodeLineContent text={text} tokens={tokens} />
      </span>
    </>
  )
}

/**
 * Jeden riadok kódu. Stav nesie glyf (`+`, `~`, pri obyčajnom zvýraznenom riadku `▶`) a skrytý popis, nie iba farba.
 * Interaktívny riadok je tlačidlo, inak obyčajný blok.
 */
export function CodeLine({
  index,
  text,
  tokens,
  state,
  accent,
  interactive,
  className,
  ...props
}: CodeLineProps) {
  const blank = text.trim() === ""
  const common = {
    // Prázdny riadok nemá text, tlačidlo by bolo bez názvu.
    "aria-label": interactive && blank ? `Prázdny riadok ${index + 1}` : undefined,
    className: cn(lineClasses(state, interactive), className),
    style: { "--accent": accent } as CSSProperties,
    "data-mark": state.mark,
    "data-focus": state.focus || undefined,
    "data-line": index,
    ...props,
  }
  const body = (
    <LineBody index={index} text={text} tokens={tokens} state={state} />
  )
  return interactive ? (
    <button type="button" {...common}>
      {body}
    </button>
  ) : (
    <div {...common}>{body}</div>
  )
}
