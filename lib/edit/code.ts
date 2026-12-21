/**
 * Kód záložky CSS pre scénu s úpravami: hodnoty deklarácií sú tie, ktoré platia
 * v aktuálnom kroku po úpravách, pridané deklarácie dostanú vlastný riadok a
 * každý upraviteľný riadok vie, ktorému pravidlu patrí.
 */

import { codeAt, type CodeVersions } from "@/lib/code/line-marks"
import { ruleKey } from "@/lib/scenario/css-parse"

import { editedRules, editKey, isOff, type Edits } from "./edits"

/** Upraviteľný riadok: pravidlo (bez `prop`) alebo deklarácia. */
export interface LineRef {
  selector: string
  prop?: string
  value?: string
  /** Vypnuté políčkom. */
  off: boolean
}

/** Kód s odkazmi na riadky a text na skopírovanie (bez vypnutých). */
export interface EditedCode {
  code: CodeVersions
  refs: (LineRef | null)[]
  copy: string
}

interface Line {
  text: string
  introducedAt: number
  changedAt: number[]
  focus: number[]
  ref: LineRef | null
}

const HEADER = /^\s*([^\s@{][^{]*?)\s*\{\s*$/
const AT = /^(@[^{]+?)\s*\{\s*$/
const DECL = /^\s*([\w-]+):\s*(.*);\s*$/

function toLines(code: CodeVersions, step: number): Line[] {
  let selector = ""
  let at: string | undefined
  return codeAt(code, step).map((text, i) => {
    at = AT.exec(text)?.[1] ?? (text === "}" ? undefined : at)
    const header = HEADER.exec(text)
    if (header) selector = ruleKey({ selector: header[1], at })
    const decl = DECL.exec(text)
    const ref = header
      ? { selector, off: false }
      : decl
        ? { selector, prop: decl[1], value: decl[2], off: false }
        : null
    return {
      text,
      ref,
      introducedAt: code.introducedAt[i],
      changedAt: code.changedAt?.[i] ?? [],
      focus: (code.focusAt ?? []).flatMap((lines, step) =>
        lines.includes(i) ? [step] : []
      ),
    }
  })
}

const plain = (text: string, step: number, ref: LineRef | null): Line => ({
  text,
  introducedAt: step,
  changedAt: [],
  focus: [],
  ref,
})

/** Riadok s hlavičkou pravidla; chýbajúce pravidlo sa pridá na koniec. */
function headerAt(lines: Line[], selector: string, step: number): number {
  const at = lines.findIndex(
    (l) => l.ref && !l.ref.prop && l.ref.selector === selector
  )
  if (at >= 0) return at
  if (lines.length) lines.push(plain("", step, null))
  const header = lines.push(
    plain(`${selector} {`, step, { selector, off: false })
  )
  lines.push(plain("}", step, null))
  return header - 1
}

/** Nastaví riadku hodnotu platnú v kroku; chýbajúci riadok vloží pred `}`. */
function place(
  lines: Line[],
  selector: string,
  { prop, value }: { prop: string; value: string },
  step: number
): void {
  const head = headerAt(lines, selector, step)
  const close = lines.findIndex((l, i) => i > head && l.text.trim() === "}")
  for (const i of [head, close]) {
    lines[i].introducedAt = Math.min(lines[i].introducedAt, step)
  }
  const found = lines
    .slice(head, close)
    .findLast((l) => l.ref?.prop === prop)
  const ref = { selector, prop, value, off: false }
  const pad = /^\s*/.exec(lines[head].text)![0]
  const text = `${pad}  ${prop}: ${value};`
  if (!found) return void lines.splice(close, 0, plain(text, step, ref))
  found.introducedAt = Math.min(found.introducedAt, step)
  Object.assign(found, { text, ref })
}

function markState(lines: Line[], edits: Edits, step: number): void {
  for (const line of lines) {
    const { ref } = line
    if (!ref || line.introducedAt > step) {
      line.ref = null
      continue
    }
    const key = editKey(ref.selector, ref.prop)
    ref.off = ref.prop
      ? isOff(edits, ref.selector, ref.prop)
      : edits.off.includes(key)
    const edited = key in edits.values && line.introducedAt < step
    if (edited) line.changedAt = [...line.changedAt, step]
  }
}

function copyText(lines: readonly Line[], step: number): string {
  return lines
    .filter((l) => l.introducedAt <= step && !l.ref?.off)
    .map((l) => l.text)
    .join("\n")
}

/** `css` je kumulatívne CSS kroku `step`, `code` finálny kód scény. */
export function editCode(
  code: CodeVersions,
  css: string,
  step: number,
  edits: Edits
): EditedCode {
  const lines = toLines(code, step)
  for (const rule of editedRules(css, edits)) {
    for (const decl of rule.declarations)
      place(lines, ruleKey(rule), decl, step)
  }
  markState(lines, edits, step)
  const steps = code.focusAt?.length ?? 0
  return {
    code: {
      lines: lines.map((l) => l.text),
      introducedAt: lines.map((l) => l.introducedAt),
      changedAt: lines.map((l) => l.changedAt),
      focusAt: Array.from({ length: steps }, (_, n) =>
        lines.flatMap((l, i) => (l.focus.includes(n) ? [i] : []))
      ),
    },
    refs: lines.map((l) => l.ref),
    copy: copyText(lines, step),
  }
}
