/**
 * Značky riadkov pre CodePanel.
 *
 * Model: panel vždy ukazuje FINÁLNY kód scény. V kroku `n` je každý riadok
 * jedného z týchto stavov (`mark`):
 * - `dim`: riadok pribudne až v neskoršom kroku (zobrazí sa stlmený),
 * - `new`: riadok pribudol práve v kroku `n`,
 * - `changed`: riadok už existoval a v kroku `n` sa upravil,
 * - `plain`: riadok platí a v tomto kroku sa nemení.
 *
 * `focus` je nezávislý príznak (autor chce upozorniť na riadok v danom kroku);
 * stlmený riadok ho nikdy nemá, ale `new` a `changed` áno.
 */

/** Stav riadku voči aktuálnemu kroku. */
export type LineMark = "new" | "changed" | "dim" | "plain"

/** Kód jednej záložky: finálne riadky a kedy čo pribudlo alebo sa zmenilo. */
export interface CodeVersions {
  /** Riadky finálneho kódu. */
  lines: string[]
  /** `introducedAt[i]` je 0-based krok, v ktorom riadok `i` pribudol. */
  introducedAt: number[]
  /** `changedAt[i]` sú kroky, v ktorých sa riadok `i` upravil (po svojom vzniku). */
  changedAt?: number[][]
  /** `focusAt[n]` sú riadky, na ktoré upozorňuje krok `n`. */
  focusAt?: number[][]
}

/** Značka jedného riadku v danom kroku. */
export interface LineState {
  mark: LineMark
  focus: boolean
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
    const introduced = versions.introducedAt[i] ?? 0
    const mark: LineMark =
      introduced > step
        ? "dim"
        : introduced === step
          ? "new"
          : versions.changedAt?.[i]?.includes(step)
            ? "changed"
            : "plain"
    return { mark, focus: mark !== "dim" && focused.has(i) }
  })
}
