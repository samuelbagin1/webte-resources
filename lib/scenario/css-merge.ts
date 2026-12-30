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
 * Výnimka je `grid-area`: prvok má jedno miesto v mriežke, preto na riadku
 * nahradí skoršie `grid-column` alebo `grid-row`.
 */

import type { CodeVersions, LineVersion } from "@/lib/code/line-marks"

import { ruleKey, type ParsedRule } from "./css-parse"
import { ScenarioError } from "./errors"

/** Deklarácia od daného kroku. */
interface ValueAt {
  step: number
  prop: string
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

/** Vlastnosti, ktoré nová vlastnosť nahradí na ich riadku. */
const REPLACES: Record<string, string[]> = { "grid-area": ["grid-column", "grid-row"] }

function setValue(decl: MergedDecl, next: ValueAt): void {
  const last = decl.history[decl.history.length - 1]
  if (last.step !== next.step && `${last.value}${next.value}`.includes("\n")) {
    throw new ScenarioError(`css: „${next.prop}“ na viacerých riadkoch sa v ďalšom kroku nedá zmeniť.`)
  }
  decl.prop = next.prop
  if (last.step === next.step) Object.assign(last, next)
  else if (last.value !== next.value || last.prop !== next.prop) decl.history.push(next)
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
        const decl =
          block.decls.find((d) => d.prop === prop) ??
          block.decls.find((d) => REPLACES[prop]?.includes(d.prop))
        const next = { step, prop, value }
        if (decl) setValue(decl, next)
        else block.decls.push({ prop, history: [next] })
      }
    }
  })
  return merged
}

function valueAt(decl: MergedDecl, step: number): ValueAt | undefined {
  const known = decl.history.filter((h) => h.step <= step)
  return known.at(-1)
}

/** Zápis deklarácie; hodnota na vlastných riadkoch začína hneď za dvojbodkou. */
const declText = ({ prop, value }: ValueAt) =>
  `${prop}:${value.startsWith("\n") ? "" : " "}${value};`

/** Blok jedného pravidla v kroku, alebo `null`, ak ešte nemá deklaráciu. */
function blockAt(rule: MergedRule, step: number): string | null {
  const lines = rule.decls.flatMap((d) => {
    const now = valueAt(d, step)
    return now ? [`  ${declText(now)}`] : []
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
      const text = (at: ValueAt) => `${pad}  ${declText(at)}`
      const last = text(d.history[d.history.length - 1])
      const changes = d.history.slice(1).map((h) => h.step)
      if (changes.length === 0) {
        // Hodnota zapísaná na viac riadkov (`grid-template-areas`).
        last
          .split("\n")
          .forEach((line, i) => push(i ? pad + line : line, d.history[0].step))
        continue
      }
      push(
        last,
        d.history[0].step,
        changes,
        changes.map((until, n) => ({ until, text: text(d.history[n]) }))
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
