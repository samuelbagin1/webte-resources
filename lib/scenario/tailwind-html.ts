/**
 * Kód záložky Tailwind: HTML scenára, v ktorom má každý prvok triedy
 * rozpísané po jednej na riadok, aby sa dal každý riadok označiť ako nový
 * alebo zmenený v správnom kroku.
 */

import type { CodeVersions, LineVersion } from "@/lib/code/line-marks"

import { elementMatches, scanElements, type HtmlElement } from "./html-match"
import { mergeClasses, type ClassEntry } from "./tailwind-merge"
import type { TwEntry } from "./types"

export type { TwEntry }

interface Line {
  text: string
  introducedAt: number
  changedAt: number[]
  previous?: LineVersion[]
  removedAt?: number
}

function classEntries(el: HtmlElement, history: TwEntry[]): ClassEntry[] {
  return history
    .filter((h) => elementMatches(el, h.selector))
    .map(({ step, classes }) => ({ step, classes }))
}

function emitTag(el: HtmlElement, history: TwEntry[], lines: Line[]): void {
  const merged = mergeClasses(classEntries(el, history)).filter(
    (m) => !el.classes.includes(m.cls)
  )
  const current = lines[lines.length - 1]
  const indent = /^\s*/.exec(current.text)?.[0] ?? ""
  current.text += `<${el.name}${el.otherAttrs} class="`
  const all = [
    ...el.classes.map((cls) => ({
      cls,
      introducedAt: 0,
      changedAt: [] as number[],
      previous: [],
      removedAt: undefined,
    })),
    ...merged,
  ]
  for (const m of all) {
    lines.push({
      text: `${indent}  ${m.cls}`,
      introducedAt: m.introducedAt,
      changedAt: m.changedAt,
      previous: m.previous.map((p) => ({
        until: p.until,
        text: `${indent}  ${p.cls}`,
      })),
      removedAt: m.removedAt,
    })
  }
  lines.push({ text: `${indent}">`, introducedAt: 0, changedAt: [] })
}

function appendText(text: string, lines: Line[]): void {
  text.split("\n").forEach((part, i) => {
    if (i > 0) lines.push({ text: "", introducedAt: 0, changedAt: [] })
    lines[lines.length - 1].text += part
  })
}

/** Do `el` sa v Tailwind zobrazení dostane aspoň jedna trieda? */
function touched(el: HtmlElement, history: TwEntry[]): boolean {
  return history.some((h) => elementMatches(el, h.selector))
}

/** Zistí selektory z histórie, ktoré nezodpovedajú žiadnemu prvku v HTML. */
export function unmatchedSelectors(html: string, history: TwEntry[]): string[] {
  const elements = scanElements(html)
  const selectors = [...new Set(history.map((h) => h.selector))]
  return selectors.filter((s) => !elements.some((el) => elementMatches(el, s)))
}

/** Vytvorí `CodeVersions` záložky Tailwind. */
export function tailwindCodeVersions(
  html: string,
  history: TwEntry[]
): CodeVersions {
  const lines: Line[] = [{ text: "", introducedAt: 0, changedAt: [] }]
  let cursor = 0
  for (const el of scanElements(html)) {
    if (!touched(el, history)) continue
    appendText(html.slice(cursor, el.start), lines)
    emitTag(el, history, lines)
    cursor = el.end
  }
  appendText(html.slice(cursor), lines)
  return {
    lines: lines.map((l) => l.text),
    introducedAt: lines.map((l) => l.introducedAt),
    changedAt: lines.map((l) => l.changedAt),
    previous: lines.map((l) => l.previous ?? []),
    removedAt: lines.map((l) => l.removedAt ?? null),
  }
}

/** Kód záložky HTML: zdroj tak, ako je, všetko od kroku 0. */
export function htmlCodeVersions(html: string): CodeVersions {
  const lines = html.split("\n")
  return {
    lines,
    introducedAt: lines.map(() => 0),
    changedAt: lines.map(() => []),
  }
}
