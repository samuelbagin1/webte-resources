/**
 * Značky riadkov pre CodePanel.
 *
 * Model: panel má v každom kroku rovnaké riadky na rovnakých miestach (finálny
 * kód scény), ale text riadku je ten, ktorý platí v danom kroku (`codeAt`).
 * V kroku `n` je každý riadok jedného z týchto stavov (`mark`):
 * - `dim`: riadok pribudne až v neskoršom kroku (zobrazí sa stlmený),
 * - `new`: riadok pribudol práve v kroku `n`,
 * - `changed`: riadok už existoval a v kroku `n` sa upravil,
 * - `removed`: v kroku `n` riadok prestal platiť (napr. trieda nahradená skratkou),
 * - `gone`: riadok prestal platiť v skoršom kroku,
 * - `plain`: riadok platí a v tomto kroku sa nemení.
 *
 * `focus` je nezávislý príznak (autor chce upozorniť na riadok v danom kroku);
 * stlmený a neplatný riadok ho nikdy nemá, ale `new` a `changed` áno.
 */

/** Stav riadku voči aktuálnemu kroku. */
export type LineMark =
  | "new"
  | "changed"
  | "removed"
  | "gone"
  | "dim"
  | "plain"

/** Starší text riadku: platí v krokoch pred `until`. */
export interface LineVersion {
  until: number
  text: string
}

/** Kód jednej záložky: finálne riadky a kedy čo pribudlo alebo sa zmenilo. */
export interface CodeVersions {
  /** Riadky finálneho kódu. */
  lines: string[]
  /** `introducedAt[i]` je 0-based krok, v ktorom riadok `i` pribudol. */
  introducedAt: number[]
  /** `changedAt[i]` sú kroky, v ktorých sa riadok `i` upravil (po svojom vzniku). */
  changedAt?: number[][]
  /** `previous[i]` sú staršie texty riadku `i` vzostupne podľa `until`. */
  previous?: LineVersion[][]
  /** `removedAt[i]` je krok, od ktorého riadok `i` neplatí, inak `null`. */
  removedAt?: (number | null)[]
  /**
   * Krok, na ktorý skočí klik na riadok, ak sa líši od `introducedAt` (scény,
   * kde celý program existuje od začiatku); `-1` znamená bez cieľa.
   */
  jumpAt?: number[]
  /** `focusAt[n]` sú riadky, na ktoré upozorňuje krok `n`. */
  focusAt?: number[][]
}

/** Značka jedného riadku v danom kroku. */
export interface LineState {
  mark: LineMark
  focus: boolean
}

/** Texty všetkých riadkov tak, ako platia v kroku `step`. */
export function codeAt(versions: CodeVersions, step: number): string[] {
  return versions.lines.map(
    (line, i) =>
      versions.previous?.[i]?.find((v) => step < v.until)?.text ?? line
  )
}

/** Text na skopírovanie: iba riadky platné v kroku `step`. */
export function copyTextAt(versions: CodeVersions, step: number): string {
  const marks = computeLineMarks(versions, step)
  return codeAt(versions, step)
    .filter((_, i) => !["dim", "removed", "gone"].includes(marks[i].mark))
    .join("\n")
}

/** Stav riadku, ktorý prestal platiť, inak `null`. */
function removedMark(
  versions: CodeVersions,
  i: number,
  step: number
): LineMark | null {
  const removed = versions.removedAt?.[i]
  if (removed === null || removed === undefined || step < removed) return null
  return step === removed ? "removed" : "gone"
}

function markOf(versions: CodeVersions, i: number, step: number): LineMark {
  const introduced = versions.introducedAt[i] ?? 0
  if (introduced > step) return "dim"
  const removed = removedMark(versions, i, step)
  if (removed) return removed
  if (introduced === step) return "new"
  return versions.changedAt?.[i]?.includes(step) ? "changed" : "plain"
}

/**
 * Vypočíta stav každého riadku pre krok `step`. Krok `Infinity` (alebo viac
 * než posledný) znamená „hotovo“: nič nie je stlmené ani nové.
 */
export function computeLineMarks(
  versions: CodeVersions,
  step: number
): LineState[] {
  const focused = new Set(versions.focusAt?.[step] ?? [])
  return versions.lines.map((_, i) => {
    const mark = markOf(versions, i, step)
    const live = mark !== "dim" && mark !== "removed" && mark !== "gone"
    return { mark, focus: live && focused.has(i) }
  })
}
