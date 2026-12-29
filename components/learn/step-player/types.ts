import type { ChangeDetails } from "@ui-sdk/core"

/** Dôvody zmeny kroku (zo spoločného slovníka UI SDK, `reset` a `drag` tiež). */
export type StepChangeReason =
  | "item-press"
  | "press"
  | "shortcut"
  | "timeout"
  | "imperative"
  | "reset"
  | "drag"

/** Voľby primitivu `stepPlayer`. */
export type StepPlayerOptions = {
  /** Riadený index kroku (0-based). */
  value?: number
  defaultValue?: number
  onValueChange?: (
    value: number,
    details: ChangeDetails<StepChangeReason>
  ) => void
  /** Počet krokov. Ak chýba, spočíta sa z vykreslených `Step`. */
  count?: number
  /** Počet riadkov kódu v kroku; autoplay dá každému sekundu (`LINE_MS`). Predvolene 1. */
  linesAt?: (index: number) => number
}

/** Stav primitivu: index, počet, prehrávanie a smer posledného pohybu. */
export type StepPlayerState = {
  value: number
  count: number
  playing: boolean
  direction: "forward" | "backward"
}

/** Props jednej časti `step`. */
export type StepProps = { value: string; index: number; title: string }

/** Jeden krok tak, ako ho vidí agent: id a názov. */
export type StepInfo = { value: string; label: string }
