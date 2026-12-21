"use client"

import type { ReactNode } from "react"

import { Checkbox } from "@/components/ui/checkbox"
import { sliceTokens } from "@/lib/code/slice-tokens"
import type { LineRef } from "@/lib/edit/code"
import { numberTokens, replaceNumber } from "@/lib/edit/numbers"
import type { HighlightLine } from "@/lib/highlight"
import type { NumberRange } from "@/lib/scenario/types"

import { CodeLineContent } from "./code-block"
import { NumberScrubber } from "./number-scrubber"

/** Čo sa dá v záložke upraviť a kam sa hlásia úpravy. */
export type CodeEditing = {
  /** Pre každý riadok kódu odkaz na pravidlo alebo deklaráciu. */
  refs: readonly (LineRef | null)[]
  numbers: readonly NumberRange[]
  toggles: boolean
  onValue: (selector: string, prop: string, value: string) => void
  onReset: (selector: string, prop: string) => void
  onToggle: (selector: string, prop?: string) => void
}

/** Zaškrtávacie políčko pravidla alebo deklarácie. */
function LineToggle({
  edit,
  index,
}: {
  edit: CodeEditing
  index: number
}) {
  const ref = edit.refs[index]
  if (!ref) return null
  const what = ref.prop
    ? `deklaráciu ${ref.prop} pravidla ${ref.selector}`
    : `pravidlo ${ref.selector}`
  return (
    <Checkbox
      aria-label={`Použiť ${what}`}
      checked={!ref.off}
      onCheckedChange={() => edit.onToggle(ref.selector, ref.prop)}
    />
  )
}

/** Riadok so stĺpcom políčka vľavo (riadok bez pravidla má prázdne miesto). */
export function ToggleRow({
  edit,
  index,
  children,
}: {
  edit: CodeEditing
  index: number
  children: ReactNode
}) {
  return (
    <div className="flex min-w-fit items-center">
      <span className="flex w-7 shrink-0 justify-center">
        <LineToggle edit={edit} index={index} />
      </span>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  )
}

/** Ťahateľné čísla riadku, alebo `null`, keď riadok žiadne nemá. */
export function numberLine(
  edit: CodeEditing,
  index: number,
  text: string,
  tokens?: HighlightLine
): ReactNode {
  const ref = edit.refs[index]
  const range = edit.numbers.find(
    (n) => n.selector === ref?.selector && n.prop === ref?.prop
  )
  if (!ref?.prop || ref.off || !range) return null
  const { selector, prop, value = "" } = ref
  const offset = text.indexOf(value, text.indexOf(":") + 1)
  const found = numberTokens(value)
  if (found.length === 0) return null
  const part = (from: number, to: number) => (
    <CodeLineContent
      text={text.slice(from, to)}
      tokens={tokens && sliceTokens(tokens, from, to)}
    />
  )
  let done = 0
  const parts = found.map((token, i) => {
    const from = offset + token.start
    const to = offset + token.end
    const before = part(done, from)
    done = to
    const name = found.length > 1 ? `, ${i + 1}. číslo` : ""
    return (
      <span key={i}>
        {before}
        <NumberScrubber
          value={token.value}
          text={text.slice(from, to)}
          tokens={tokens && sliceTokens(tokens, from, to)}
          range={range}
          label={`${prop} pravidla ${selector}${name}`}
          onChange={(n) =>
            edit.onValue(selector, prop, replaceNumber(value, i, n))
          }
          onReset={() => edit.onReset(selector, prop)}
        />
      </span>
    )
  })
  return (
    <>
      {parts}
      {part(done, text.length)}
    </>
  )
}
