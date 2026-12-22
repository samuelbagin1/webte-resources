"use client"

import type { CSSProperties, HTMLAttributes, ReactNode } from "react"

import type { LineState } from "@/lib/code/line-marks"
import type { HighlightLine } from "@/lib/highlight"
import { cn } from "@/lib/utils"

import { CodeLineContent } from "./code-block"

const GLYPH = {
  new: "+",
  changed: "~",
  removed: "−",
  gone: "",
  dim: "",
  plain: "",
} as const
const LABEL = {
  new: "Nový riadok",
  changed: "Zmenený riadok",
  removed: "Odstránený riadok",
  gone: "Už neplatí",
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
  /**
   * Obsah s vlastnými ovládačmi (ťahateľné čísla). Riadok potom nie je
   * tlačidlo (tlačidlo v tlačidle nie je platné), skok na krok robí číslo riadku.
   */
  content?: ReactNode
  /** Vypnutý riadok (políčko): prečiarknutý. */
  off?: boolean
} & Omit<HTMLAttributes<HTMLElement>, "children" | "content">

/** Sivá farba komentára nemá na zvýraznenom pozadí kontrast 4,5 : 1. */
function isMarkedComment(text: string, { mark }: LineState) {
  return text.trimStart().startsWith("//") && (mark === "new" || mark === "changed")
}

/** Triedy riadku podľa stavu; pozadie a okraj nikdy nie sú jediný nosič informácie. */
function lineClasses({ mark, focus }: LineState, interactive: boolean, comment: boolean) {
  return cn(
    "grid w-full grid-cols-[1.25rem_2.5rem_1fr] border-l-2 text-left whitespace-pre",
    mark === "new" && "bg-diff-added",
    mark === "changed" && "bg-diff-changed",
    mark === "removed" && "bg-diff-removed line-through",
    mark === "gone" && "line-through [&_span]:text-muted-foreground!",
    // Stlmené riadky sú jednofarebné `muted-foreground` (kontrast aspoň 4,5 : 1), nie priehľadné.
    mark === "dim" && "[&_span]:text-muted-foreground! forced-colors:[&_span]:text-[GrayText]!",
    comment && "[&_span]:text-foreground!",
    focus ? "border-(--accent)" : "border-transparent",
    interactive &&
      "cursor-pointer hover:bg-foreground/5 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
  )
}

/** Atribúty, ktoré patria na tlačidlo čísla riadku, keď riadok má ovládače. */
type Jump = Pick<
  HTMLAttributes<HTMLElement>,
  "tabIndex" | "onFocus" | "onBlur" | "onClick"
>

function LineNumber({ index, jump }: { index: number; jump?: Jump }) {
  const style = "pr-3 text-right text-muted-foreground select-none"
  if (!jump) {
    return (
      <span aria-hidden className={style}>
        {index + 1}
      </span>
    )
  }
  return (
    <button
      type="button"
      data-jump
      aria-label={`Riadok ${index + 1}: prejsť na krok`}
      className={cn(
        style,
        "cursor-pointer focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
      )}
      {...jump}
      onClick={(e) => {
        e.stopPropagation()
        jump.onClick?.(e)
      }}
    >
      {index + 1}
    </button>
  )
}

/** Obsah riadku: glyf, číslo a kód so skrytým popisom stavu pre čítače obrazovky. */
function LineBody({
  index,
  text,
  tokens,
  state: { mark, focus },
  content,
  off,
  jump,
}: Pick<
  CodeLineProps,
  "index" | "text" | "tokens" | "state" | "content" | "off"
> & { jump?: Jump }) {
  const label = [
    focus ? "Zvýraznený riadok" : "",
    LABEL[mark],
    off ? "Vypnuté" : "",
  ]
    .filter(Boolean)
    .join(". ")
  return (
    <>
      <span aria-hidden className="text-center text-muted-foreground">
        {GLYPH[mark] || (focus ? "▶" : "")}
      </span>
      <LineNumber index={index} jump={jump} />
      <span data-code data-off={off || undefined} className={cn("min-w-0", off && "line-through")}>
        {label && <span className="sr-only">{label}: </span>}
        {content ?? <CodeLineContent text={text} tokens={tokens} />}
      </span>
    </>
  )
}

/**
 * Jeden riadok kódu. Stav nesie glyf (`+`, `~`, pri obyčajnom zvýraznenom riadku `▶`) a skrytý popis, nie iba farba.
 * Interaktívny riadok je tlačidlo, inak obyčajný blok. Riadok s ovládačmi
 * (`content`) je blok, v ktorom na krok skáče tlačidlo s číslom riadku.
 */
export function CodeLine({
  index,
  text,
  tokens,
  state,
  accent,
  interactive,
  content,
  off,
  className,
  ...props
}: CodeLineProps) {
  const blank = text.trim() === ""
  const common = {
    className: cn(lineClasses(state, interactive, isMarkedComment(text, state)), className),
    style: { "--accent": accent } as CSSProperties,
    "data-mark": state.mark,
    "data-focus": state.focus || undefined,
    "data-line": index,
  }
  const body = { index, text, tokens, state, content, off }
  if (content) {
    const { tabIndex, onFocus, onBlur, onClick, ...rest } = props
    const jump = interactive
      ? { tabIndex, onFocus, onBlur, onClick }
      : undefined
    return (
      <div {...common} {...rest} onClick={onClick}>
        <LineBody {...body} jump={jump} />
      </div>
    )
  }
  // Prázdny riadok nemá text, tlačidlo by bolo bez názvu.
  const name =
    interactive && blank ? `Prázdny riadok ${index + 1}` : undefined
  return interactive ? (
    <button type="button" aria-label={name} {...common} {...props}>
      <LineBody {...body} />
    </button>
  ) : (
    <div {...common} {...props}>
      <LineBody {...body} />
    </div>
  )
}
