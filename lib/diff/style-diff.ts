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
  /** Zhodné časti zoznamu selektorov. */
  label?: string
  /** Počet prvkov sledovania. */
  of?: number
  /** Poradie prvku medzi nimi. */
  at?: number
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
  /** Hotový text pre zmeny, ktoré nepotrebujú dvojicu hodnôt. */
  summary?: string
  before: string
  after: string
  /** Výnimka: `after` je jej správa a `before` sa nezobrazí. */
  failure?: boolean
  /** Na koľkých prvkoch zhodných so selektorom sa zmena stala (rovnaká zmena = jeden riadok). */
  count: number
  /** Z koľkých prvkov sledovania. */
  of?: number
  /** Časti zoznamu selektorov, ktorých sa zmena týka. */
  labels?: string[]
  /** Poradia zmenených prvkov (od 1). */
  positions?: number[]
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
  /** Jedno sledovanie alebo zoznam; riadky idú v poradí sledovaní a vlastností. */
  watch?: DiffWatch | DiffWatch[]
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

/** Zaokrúhli čísla pred `px` na najviac 1 desatinné miesto bez koncovej `.0` (`84.6875px` → `84.7px`). */
export function roundPx(value: string): string {
  return value.replace(/(-?\d*\.\d+)px/g, (_, n: string) => {
    const rounded = Math.round(parseFloat(n) * 10) / 10
    return `${Object.is(rounded, -0) ? 0 : rounded}px`
  })
}

function tidy(value: string): string {
  return roundPx(normalizeColors(value.trim())) || "—"
}

function normalize(item: ChangeItem): ChangeItem {
  return { ...item, before: tidy(item.before), after: tidy(item.after) }
}

/** Riadok s počtom prvkov, ktoré sa zmenili rovnako. */
type Counted = ChangeItem & {
  count: number
  labels?: string[]
  positions?: number[]
}

const sameChange = (a: ChangeItem, b: ChangeItem) =>
  a.selector === b.selector && a.before === b.before && a.after === b.after

/** Rovnaká zmena tej istej vlastnosti na viacerých prvkoch (napr. 4 bunky `td`) sa spojí do jedného riadku s počtom. */
function aggregate(items: ChangeItem[]): Counted[] {
  const out: Counted[] = []
  for (const item of items) {
    const same = out.find((o) => o.prop === item.prop && sameChange(o, item))
    if (same) join(same, item)
    else out.push(first(item))
  }
  return out
}

/** Riadok z prvého prvku so zmenou. */
function first({ label, at, ...rest }: ChangeItem): Counted {
  return {
    ...rest,
    count: 1,
    ...(label && { labels: [label] }),
    ...(at && { positions: [at] }),
  }
}

/** Pripojí ďalší prvok s rovnakou zmenou k riadku. */
function join(row: Counted, { label, at }: ChangeItem): void {
  row.count += 1
  if (label && !row.labels?.includes(label)) row.labels?.push(label)
  if (at) row.positions?.push(at)
}

/**
 * `box-width` (rozmer border boxu) sa zobrazí iba vtedy, keď sa líši od
 * vypočítanej `width` (rovnaké pred a po): inak by sa ten istý údaj ukázal
 * dvakrát („šírka“ aj „šírka boxu“). To isté pre výšku.
 */
function dropRedundantBox(items: Counted[]): Counted[] {
  return items.filter((item) => {
    const computed = /^box-(width|height)$/.exec(item.prop)?.[1]
    if (!computed) return true
    return !items.some((o) => o.prop === computed && sameChange(o, item))
  })
}

/** Zlúči štyri strany s rovnakou zmenou (a rovnakým počtom prvkov) do jedného riadku. */
function collapseSides(items: Counted[]): Counted[] {
  const out: Counted[] = []
  const done = new Set<string>()
  for (const item of items) {
    const fam = family(item.prop)
    const key = `${item.selector}|${fam}`
    if (fam === item.prop) {
      out.push(item)
      continue
    }
    if (done.has(key)) continue
    const group = items.filter(
      (o) => o.selector === item.selector && family(o.prop) === fam
    )
    const sides = new Set(group.map((o) => o.prop))
    const same = group.every(
      (o) => sameChange(o, item) && o.count === item.count
    )
    if (sides.size === 4 && same) {
      done.add(key)
      out.push({ ...item, prop: fam })
    } else out.push(item)
  }
  return out
}

function select(
  items: ChangeItem[],
  watch?: DiffWatch | DiffWatch[]
): ChangeItem[] {
  if (!watch) return items
  const watches = [watch].flat()
  const picked = items
    .map((item, order) => {
      const w = watches.findIndex((x) => x.selector === item.selector)
      const prop = w < 0 ? -1 : watchIndex(item.prop, watches[w])
      return { item, order, w, prop }
    })
    .filter((x) => x.prop >= 0)
  picked.sort((a, b) => a.w - b.w || a.prop - b.prop || a.order - b.order)
  return picked.map((x) => x.item)
}

/**
 * Z surových zmien vyrobí riadky panelu: vyberie sledované vlastnosti,
 * zjednotí farby, zaokrúhli px, spojí rovnaké zmeny viacerých prvkov do
 * riadku s počtom, vynechá zdvojenú šírku a výšku boxu, zlúči štyri strany,
 * vynechá nezmenené a obmedzí počet.
 */
export function toChangeRows(
  items: ChangeItem[],
  { watch, max = 5 }: ChangeRowsOptions = {}
): ChangeRows {
  const picked = select(items.map(normalize), watch)
  const rows = collapseSides(dropRedundantBox(aggregate(picked)))
    .filter((i) => i.before !== i.after)
    .map((i) => ({ ...i, label: propLabel(i.prop) }))
  return {
    rows: rows.slice(0, Math.max(0, max)),
    more: Math.max(0, rows.length - Math.max(0, max)),
    isEmpty: rows.length === 0,
  }
}
