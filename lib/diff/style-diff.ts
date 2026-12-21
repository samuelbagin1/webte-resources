/**
 * Prezentácia zmien pre panel „Čo sa zmenilo“. Surový rozdiel (vypočítaných
 * štýlov a rozmerov) vzniká v iframe; tu sa iba vyberie, pospája a pomenuje.
 * Pravidlá proti šumu (PLAN §12): len sledované vlastnosti, najviac `max`
 * riadkov, zvyšok sa iba spočíta.
 */

import { normalizeColors } from "./color"
import { propLabel } from "./prop-labels"

/** Surová zmena z iframe (`changes.items`). */
export interface ChangeItem {
  selector: string
  prop: string
  before: string
  after: string
}

/** Sledovanie: selektor a vlastnosti v poradí zobrazenia. */
export interface DiffWatch {
  selector: string
  props: string[]
}

/** Riadok panelu. */
export interface ChangeRow {
  selector: string
  /** Vlastnosť; pri zlúčených stranách skratka (`padding`, `border-width`). */
  prop: string
  label: string
  before: string
  after: string
}

/** Výsledok `toChangeRows`. */
export interface ChangeRows {
  rows: ChangeRow[]
  /** Počet zmien nad rámec `max` („ďalšie“). */
  more: number
  /** Nie je čo ukázať (žiadne sledované zmeny). */
  isEmpty: boolean
}

/** Voľby `toChangeRows`. */
export interface ChangeRowsOptions {
  watch?: DiffWatch
  /** Najviac riadkov v panele (predvolene 5). */
  max?: number
}

const SIDE = "(top|right|bottom|left)"
const SIDE_PROP = [
  new RegExp(`^(padding|margin)-${SIDE}$`),
  new RegExp(`^(border)-${SIDE}-(width|style|color)$`),
]

/** Rodina vlastnosti: `padding-left` → `padding`, `border-top-width` → `border-width`. */
function family(prop: string): string {
  const [spacing, border] = SIDE_PROP
  const s = spacing.exec(prop)
  if (s) return s[1]
  const b = border.exec(prop)
  return b ? `border-${b[3]}` : prop
}

function matchesWatchProp(prop: string, watched: string): boolean {
  return (
    prop === watched ||
    prop === `box-${watched}` ||
    family(prop) === watched ||
    prop.startsWith(`${watched}-`)
  )
}

function watchIndex(prop: string, watch: DiffWatch): number {
  return watch.props.findIndex((w) => matchesWatchProp(prop, w))
}

function normalize(item: ChangeItem): ChangeItem {
  return {
    ...item,
    before: normalizeColors(item.before.trim()) || "—",
    after: normalizeColors(item.after.trim()) || "—",
  }
}

/** Zlúči štyri strany s rovnakou zmenou do jedného riadku. */
function collapseSides(items: ChangeItem[]): ChangeItem[] {
  const out: ChangeItem[] = []
  const done = new Set<string>()
  for (const item of items) {
    const fam = family(item.prop)
    const key = `${item.selector}|${fam}`
    if (fam === item.prop || done.has(key)) {
      if (fam === item.prop) out.push(item)
      continue
    }
    const group = items.filter(
      (o) => o.selector === item.selector && family(o.prop) === fam
    )
    const sides = new Set(group.map((o) => o.prop))
    const same = group.every(
      (o) => o.before === item.before && o.after === item.after
    )
    if (sides.size === 4 && same) {
      done.add(key)
      out.push({ ...item, prop: fam })
    } else out.push(item)
  }
  return out
}

/** Rovnaká zmena na viacerých prvkoch (napr. dve bunky `td`) sa ukáže raz. */
function dedupe(items: ChangeItem[]): ChangeItem[] {
  const seen = new Set<string>()
  return items.filter((i) => {
    const key = [i.selector, i.prop, i.before, i.after].join("|")
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}

function select(items: ChangeItem[], watch?: DiffWatch): ChangeItem[] {
  if (!watch) return items
  const picked = items
    .filter((i) => i.selector === watch.selector)
    .map((item, order) => ({ item, order, rank: watchIndex(item.prop, watch) }))
    .filter((x) => x.rank >= 0)
  picked.sort((a, b) => a.rank - b.rank || a.order - b.order)
  return picked.map((x) => x.item)
}

/**
 * Z surových zmien vyrobí riadky panelu: vyberie sledované vlastnosti,
 * zjednotí farby, zlúči štyri strany, vynechá nezmenené a obmedzí počet.
 */
export function toChangeRows(
  items: ChangeItem[],
  { watch, max = 5 }: ChangeRowsOptions = {}
): ChangeRows {
  const rows = dedupe(collapseSides(select(items.map(normalize), watch)))
    .filter((i) => i.before !== i.after)
    .map((i) => ({ ...i, label: propLabel(i.prop) }))
  return {
    rows: rows.slice(0, Math.max(0, max)),
    more: Math.max(0, rows.length - Math.max(0, max)),
    isEmpty: rows.length === 0,
  }
}
