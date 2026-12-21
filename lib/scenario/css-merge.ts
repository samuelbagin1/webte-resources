/**
 * Spájanie pravidiel CSS naprieč krokmi.
 *
 * Rozhodnutie: deklarácie rovnakého selektora sa zlievajú do JEDNÉHO bloku
 * v poradí, v akom pribudli. Študent tak vidí bežný stylesheet, nie sled
 * opakovaných `.karta { … }`, a „jedna zmena na krok“ ostáva zachovaná, lebo
 * každý riadok pozná krok, v ktorom pribudol (`introducedAt`) alebo sa zmenil
 * (`changedAt`). Ak neskorší krok zapíše tú istú vlastnosť, prepíše hodnotu na
 * pôvodnom mieste. Skratky (`padding`) a podvlastnosti (`padding-left`) sa
 * nezlučujú: ide o rôzne riadky, v poradí zápisu platí kaskáda ako v CSS.
 */

import type { CodeVersions, LineVersion } from "@/lib/code/line-marks"

import type { ParsedRule } from "./css-parse"

/** Hodnota vlastnosti od daného kroku. */
interface ValueAt {
  step: number
  value: string
}

/** Zlúčená deklarácia s históriou hodnôt. */
export interface MergedDecl {
  prop: string
  history: ValueAt[]
}

/** Zlúčený blok jedného selektora. */
export interface MergedRule {
  selector: string
  firstStep: number
  decls: MergedDecl[]
}

function setValue(decl: MergedDecl, step: number, value: string): void {
  const last = decl.history[decl.history.length - 1]
  if (last.step === step) last.value = value
  else if (last.value !== value) decl.history.push({ step, value })
}

/** Zlúči pravidlá všetkých krokov (`stepRules[n]` sú pravidlá kroku n). */
export function mergeRules(stepRules: ParsedRule[][]): MergedRule[] {
  const merged: MergedRule[] = []
  stepRules.forEach((rules, step) => {
    for (const rule of rules) {
      let block = merged.find((r) => r.selector === rule.selector)
      if (!block) {
        block = { selector: rule.selector, firstStep: step, decls: [] }
        merged.push(block)
      }
      for (const { prop, value } of rule.declarations) {
        const decl = block.decls.find((d) => d.prop === prop)
        if (decl) setValue(decl, step, value)
        else block.decls.push({ prop, history: [{ step, value }] })
      }
    }
  })
  return merged
}

function valueAt(decl: MergedDecl, step: number): string | undefined {
  const known = decl.history.filter((h) => h.step <= step)
  return known.length > 0 ? known[known.length - 1].value : undefined
}

/** Kumulatívne CSS krokov 0..`step` ako bežný stylesheet. */
export function renderCssAt(rules: MergedRule[], step: number): string {
  const blocks: string[] = []
  for (const rule of rules) {
    const lines = rule.decls.flatMap((d) => {
      const value = valueAt(d, step)
      return value === undefined ? [] : [`  ${d.prop}: ${value};`]
    })
    if (lines.length > 0) {
      blocks.push(`${rule.selector} {\n${lines.join("\n")}\n}`)
    }
  }
  return blocks.join("\n\n")
}

/** Kód záložky CSS: finálne riadky s `introducedAt`, `changedAt` a staršími textami. */
export function cssCodeVersions(rules: MergedRule[]): CodeVersions {
  const lines: string[] = []
  const introducedAt: number[] = []
  const changedAt: number[][] = []
  const previous: LineVersion[][] = []
  const push = (
    text: string,
    at: number,
    changes: number[] = [],
    older: LineVersion[] = []
  ) => {
    lines.push(text)
    introducedAt.push(at)
    changedAt.push(changes)
    previous.push(older)
  }
  rules.forEach((rule, i) => {
    if (i > 0) push("", rule.firstStep)
    push(`${rule.selector} {`, rule.firstStep)
    for (const d of rule.decls) {
      const text = (value: string) => `  ${d.prop}: ${value};`
      const changes = d.history.slice(1).map((h) => h.step)
      push(
        text(d.history[d.history.length - 1].value),
        d.history[0].step,
        changes,
        changes.map((until, n) => ({ until, text: text(d.history[n].value) }))
      )
    }
    push("}", rule.firstStep)
  })
  return { lines, introducedAt, changedAt, previous }
}
