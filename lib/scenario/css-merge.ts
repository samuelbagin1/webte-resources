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

import { ruleKey, type ParsedRule } from "./css-parse"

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
  at?: string
  firstStep: number
  decls: MergedDecl[]
}

function setValue(decl: MergedDecl, step: number, value: string): void {
  const last = decl.history[decl.history.length - 1]
  if (last.step === step) last.value = value
  else if (last.value !== value) decl.history.push({ step, value })
}

/** Nové pravidlo at-pravidla ide k ostatným s rovnakou podmienkou, iné na koniec. */
function insert(merged: MergedRule[], block: MergedRule): void {
  const last = block.at ? merged.findLastIndex((r) => r.at === block.at) : -1
  if (last < 0) merged.push(block)
  else merged.splice(last + 1, 0, block)
}

/** Po sebe idúce pravidlá s rovnakým at-pravidlom. */
function groups(rules: MergedRule[]): MergedRule[][] {
  const out: MergedRule[][] = []
  for (const rule of rules) {
    const last = out.at(-1)
    if (rule.at && last?.[0].at === rule.at) last.push(rule)
    else out.push([rule])
  }
  return out
}

/** Zlúči pravidlá všetkých krokov (`stepRules[n]` sú pravidlá kroku n). */
export function mergeRules(stepRules: ParsedRule[][]): MergedRule[] {
  const merged: MergedRule[] = []
  stepRules.forEach((rules, step) => {
    for (const rule of rules) {
      const key = ruleKey(rule)
      let block = merged.find((r) => ruleKey(r) === key)
      if (!block) {
        block = { selector: rule.selector, firstStep: step, decls: [] }
        if (rule.at) block.at = rule.at
        insert(merged, block)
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

/** Blok jedného pravidla v kroku, alebo `null`, ak ešte nemá deklaráciu. */
function blockAt(rule: MergedRule, step: number): string | null {
  const lines = rule.decls.flatMap((d) => {
    const value = valueAt(d, step)
    return value === undefined ? [] : [`  ${d.prop}: ${value};`]
  })
  return lines.length ? `${rule.selector} {\n${lines.join("\n")}\n}` : null
}

const indent = (text: string) => text.replace(/^(?=.)/gm, "  ")

/** Kumulatívne CSS krokov 0..`step` ako bežný stylesheet. */
export function renderCssAt(rules: MergedRule[], step: number): string {
  return groups(rules)
    .flatMap((group) => {
      const blocks = group.flatMap((r) => blockAt(r, step) ?? [])
      if (blocks.length === 0) return []
      const body = blocks.join("\n\n")
      const { at } = group[0]
      return [at ? `${at} {\n${indent(body)}\n}` : body]
    })
    .join("\n\n")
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
  const pushRule = (rule: MergedRule, pad: string) => {
    push(`${pad}${rule.selector} {`, rule.firstStep)
    for (const d of rule.decls) {
      const text = (value: string) => `${pad}  ${d.prop}: ${value};`
      const changes = d.history.slice(1).map((h) => h.step)
      push(
        text(d.history[d.history.length - 1].value),
        d.history[0].step,
        changes,
        changes.map((until, n) => ({ until, text: text(d.history[n].value) }))
      )
    }
    push(`${pad}}`, rule.firstStep)
  }
  groups(rules).forEach((group, i) => {
    const { at } = group[0]
    const first = Math.min(...group.map((r) => r.firstStep))
    if (i > 0) push("", first)
    if (at) push(`${at} {`, first)
    group.forEach((rule, n) => {
      if (n > 0) push("", rule.firstStep)
      pushRule(rule, at ? "  " : "")
    })
    if (at) push("}", first)
  })
  return { lines, introducedAt, changedAt, previous }
}
