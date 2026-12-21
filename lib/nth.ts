/**
 * Čistá logika pseudotried `:nth-*` (PLAN §6.10, `NthRuler`): rozbor vzorca
 * `an+b`, výber zhodných poradí medzi súrodencami a tabuľka `n → an+b`.
 * Žiadny DOM; poradia sú 1-based a pri `:nth-last-*` sa počítajú od konca.
 */

/** Vzorec `an+b` (`odd` = `2n+1`, `even` = `2n`). */
export interface NthFormula {
  a: number
  b: number
}

/** Druh pseudotriedy: počíta sa od konca (`last`) a/alebo medzi prvkami rovnakej značky (`ofType`). */
export interface NthKind {
  fromEnd: boolean
  ofType: boolean
}

/** Rozobraný selektor s nth pseudotriedou. */
export interface NthSelector extends NthKind {
  /** Značka prvku pred pseudotriedou (`tr`, `td`; `*` ak chýba). */
  tag: string
  formula: NthFormula
  /** Pôvodný text pseudotriedy, napr. `:nth-last-child(-n+3)`. */
  source: string
  /** Selektor všetkých kandidátov (bez pseudotriedy): `tr` z `tr:nth-last-child(-n+3) td`. */
  candidates: string
  /** Selektor zhôd (po pseudotriedu): `tr:nth-last-child(-n+3)`. */
  matched: string
}

/** Riadok tabuľky `n → an+b`. */
export interface NthTableRow {
  n: number
  value: number
  /** Poradie existuje medzi `count` súrodencami (1 ≤ value ≤ count). */
  valid: boolean
}

const AN_B = /^([+-]?\d*)n(?:([+-])(\d+))?$/

/** Rozoberie vzorec (`2n+1`, `-n+3`, `n+2`, `5`, `odd`, `even`); neplatný dá `null`. */
export function parseFormula(text: string): NthFormula | null {
  const t = text.toLowerCase().replace(/\s+/g, "")
  if (t === "odd") return { a: 2, b: 1 }
  if (t === "even") return { a: 2, b: 0 }
  if (/^[+-]?\d+$/.test(t)) return { a: 0, b: Number(t) }
  const m = AN_B.exec(t)
  if (!m) return null
  const [, rawA, sign, rawB] = m
  const a = rawA === "" || rawA === "+" ? 1 : rawA === "-" ? -1 : Number(rawA)
  const b = rawB ? Number(rawB) * (sign === "-" ? -1 : 1) : 0
  return { a, b }
}

/** Existuje `n ≥ 0` s `a·n + b = index`? */
export function matchesIndex(index: number, { a, b }: NthFormula): boolean {
  if (a === 0) return index === b
  const n = (index - b) / a
  return Number.isInteger(n) && n >= 0
}

/** Zhodné poradia (od 1) medzi `count` súrodencami. */
export function matchingIndices(count: number, formula: NthFormula): number[] {
  return Array.from({ length: Math.max(0, count) }, (_, i) => i + 1).filter(
    (i) => matchesIndex(i, formula)
  )
}

/** Poradie prvku na pozícii `position` (od 1 zľava) z `count`; od konca ak `fromEnd`. */
export function orderOf(
  position: number,
  count: number,
  fromEnd: boolean
): number {
  return fromEnd ? count - position + 1 : position
}

/** Zapíše vzorec ako v CSS: `n+2`, `-n+3`, `2n+1`, `3`. */
export function formulaText({ a, b }: NthFormula): string {
  if (a === 0) return String(b)
  const head = a === 1 ? "n" : a === -1 ? "-n" : `${a}n`
  if (b === 0) return head
  return `${head}${b > 0 ? "+" : "-"}${Math.abs(b)}`
}

/** Tabuľka `n → an+b` pre `n = 0, 1, 2…`, kým hodnoty ešte patria do `1..count` (najviac `limit` riadkov). */
export function nthTable(
  formula: NthFormula,
  count: number,
  limit = 6
): NthTableRow[] {
  const rows: NthTableRow[] = []
  for (let n = 0; n < limit; n++) {
    const value = formula.a * n + formula.b
    rows.push({ n, value, valid: value >= 1 && value <= count })
    if (formula.a === 0) break
    if (formula.a > 0 && value > count) break
    if (formula.a < 0 && value < 1) break
  }
  return rows
}

const PSEUDO =
  /:(nth-(?:last-)?(?:child|of-type)|first-child|last-child|first-of-type|last-of-type)(?:\(([^)]*)\))?/g
/** Značka zloženého selektora, ktorý končí tesne pred pseudotriedou. */
const TAG_BEFORE =
  /(?:^|[\s>+~,])([a-zA-Z][\w-]*|\*)?(?:[.#][\w-]+)*(?::[\w-]+(?:\([^)]*\))?)*$/

function kindOf(name: string): NthKind {
  return { fromEnd: name.includes("last"), ofType: name.includes("of-type") }
}

function formulaOf(name: string, arg: string | undefined): NthFormula | null {
  if (name.startsWith("first") || name.startsWith("last")) return { a: 0, b: 1 }
  return arg === undefined ? null : parseFormula(arg)
}

/**
 * Nájde v selektore (jedno pravidlo, napr. `tr:nth-last-child(-n+3) td`)
 * poslednú štrukturálnu pseudotriedu; `first-*` a `last-*` majú vzorec `1`.
 * Bez takej pseudotriedy alebo pri neplatnom vzorci vráti `null`.
 */
export function parseNthSelector(selector: string): NthSelector | null {
  let found: NthSelector | null = null
  for (const p of selector.matchAll(PSEUDO)) {
    const formula = formulaOf(p[1], p[2])
    if (!formula) continue
    const before = selector.slice(0, p.index)
    const tag = TAG_BEFORE.exec(before)?.[1] ?? "*"
    const end = (p.index ?? 0) + p[0].length
    found = {
      tag,
      formula,
      source: p[0],
      candidates: before,
      matched: selector.slice(0, end),
      ...kindOf(p[1]),
    }
  }
  return found
}
