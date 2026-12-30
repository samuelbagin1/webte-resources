/**
 * Spoločné typy scenárov (PLAN §6.9). Čisté dáta, žiadne funkcie: hotový
 * scenár sa preto dá bez problémov odovzdať z servera do klientskych komponentov.
 */

import type { CodeVersions } from "@/lib/code/line-marks"
import type { CodeTabId } from "@/lib/code/tabs"

import type { OverlayKind } from "./overlay"

/** Čo sledovať pre panel „Čo sa zmenilo“: selektor a zoznam vlastností. */
export interface Watch {
  selector: string
  props: string[]
}

/** Samostatná otázka v texte lekcie (`PredictCard`). */
export interface Predict {
  question: string
  options: string[]
  /** Index správnej odpovede v `options` (od 0). */
  answer: number
}

/** Rozsah riadkov finálneho kódu, 0-based a vrátane oboch koncov. */
export type LineRange = readonly [start: number, end: number]

/** Ručne zadaná zmena tam, kde sa nedá vyrátať z prehliadača. */
export interface Change {
  selector: string
  prop: string
  before: string
  after: string
}

/** Základ každého kroku, nezávislý od typu scenára. */
export interface StepBase {
  /** Stabilné id do URL: malé písmená, číslice a pomlčky. */
  id: string
  /** Krátky názov na časovej osi. */
  title: string
  /** 1–2 vecné vety „prečo to takto vyzerá“ (inline markdown). */
  explain: string
  watch?: Watch
  changes?: Change[]
  /** Výpočet, napr. `200 + 20 + 20 = 240`. */
  math?: string
  /** Ručné zvýraznenie riadkov finálneho kódu v danej záložke. */
  focus?: Partial<Record<CodeTabId, LineRange>>
}

/** Atribúty, ktoré krok nastaví prvkom: `{ "h1": { style: "color: green" } }`. */
export type AttrsBySelector = Record<string, Record<string, string>>

/** Zápis tried jedného kroku pre jeden selektor. */
export interface TwEntry {
  step: number
  selector: string
  classes: string[]
}

/** Možnosť prepínača alebo zoznamu; reťazec znamená rovnakú hodnotu aj popis. */
export type ControlOption =
  | string
  | { value: string; label?: string; /** Tailwind trieda hodnoty. */ tw?: string }

/** Ovládač jednej vlastnosti pravidla (`PropertyControls`). */
export type Control = {
  /** Selektor pravidla, ktorému sa hodnota nastaví. */
  selector: string
  /** Vlastnosť CSS. */
  prop: string
  /** Popis; predvolene názov vlastnosti a selektor. */
  label?: string
} & (
  | {
      type: "slider"
      min: number
      max: number
      step?: number
      /** Jednotka hodnoty, predvolene `px` (`""` pre číslo bez jednotky). */
      unit?: string
      /** Poloha posuvníka, kým vlastnosť nie je nastavená. */
      initial?: number
      /** Tailwind trieda so zástupkou `{value}`, napr. `w-[{value}]`. */
      tw?: string
    }
  | { type: "toggle" | "select"; options: ControlOption[] }
)

/** Číslo v kóde, ktoré sa dá ťahať alebo meniť šípkami. */
export interface NumberRange {
  selector: string
  prop: string
  min: number
  max: number
  /** Predvolene 1. */
  step?: number
}

/** Prepínač obsahu: atribúty (`hidden: null` prvok ukáže), CSS a Tailwind triedy. */
export interface SwitchOption {
  label: string
  /** `selektor → atribút → hodnota`; `null` atribút odstráni. */
  attrs?: Record<string, Record<string, string | null>>
  /** CSS pridané po zapnutí. */
  css?: string
  /** Tailwind triedy pridané po zapnutí. */
  tw?: Record<string, string>
}

/** Počítadlo prvkov: z prvkov `selector` ostane zobrazených zvolený počet. */
export interface CounterOption {
  label: string
  selector: string
  /** Predvolene 1. */
  min?: number
  /** Predvolene všetky. */
  initial?: number
}

/** Prepínač preložený na cesty prvkov. */
export interface ContentSwitch {
  label: string
  css?: string
  tw?: Record<string, string>
  on: Record<string, Record<string, string | null>>
  off: Record<string, Record<string, string | null>>
}

/** Počítadlo preložené na cesty prvkov. */
export interface ContentCounter {
  label: string
  min: number
  initial: number
  paths: string[]
}

/** Šírka náhľadu, ktorú môže meniť krok aj používateľ (skutočný viewport iframe). */
export interface ViewportOptions {
  /** Predvolená šírka v px; bez nej šírka panela. */
  width?: number
  /** Rozsah posuvníka, predvolene 280 – 1200 px. */
  min?: number
  max?: number
  /** Výška náhľadu v px (predvolene 240). */
  height?: number
  /**
   * Tlačidlá s hotovými šírkami. `screen` zmenší náhľad na danú šírku, ako keď
   * telefón zmenší široké rozloženie.
   */
  presets?: { label: string; width: number; screen?: number }[]
}

/** Interaktívne časti scény, spoločné pre scenár aj ihrisko. */
export interface InteractionOptions {
  /** Ovládače vlastností pod náhľadom. */
  controls?: Control[]
  /** Čísla v kóde, ktoré sa dajú ťahať. */
  numbers?: NumberRange[]
  /** Zaškrtávacie políčka pri pravidlách a deklaráciách (ako v DevTools). */
  toggles?: boolean
  /** Kontajner pre prekrytia `flex` a `grid`; predvolene `watch.selector`. */
  container?: string
  /** Prepínače obsahu a pravidiel. */
  switches?: SwitchOption[]
  /** Počítadlá položiek (tlačidlá − a +). */
  counters?: CounterOption[]
  /** Nastaviteľná šírka náhľadu; povinná pri `@media` a `width` kroku. */
  viewport?: ViewportOptions
}

/** Krok CSS scenára: pravidlá CSS a voliteľne Tailwind triedy toho istého kroku. */
export interface CssStep extends StepBase {
  /** Pravidlá pridané v tomto kroku (jednoduché `selektor { vlastnosť: hodnota }`). Povinné, ak krok nemá `attrs`. */
  css?: string
  /** Atribúty pridané prvkom v tomto kroku (napr. inline `style`); `class` a `on…` nie. */
  attrs?: AttrsBySelector
  /**
   * Selektor prvkov, ktoré v tomto kroku pribudnú. Pred krokom sú v náhľade
   * skryté (`hidden`) a ich riadky v záložke HTML sú stlmené. Nekombinuje sa
   * s `tw` a `attrs`.
   */
  add?: string
  /** Tailwind triedy pridané v tomto kroku podľa selektora. */
  tw?: Record<string, string>
  /** Na čo zamieriť pred aplikovaním kroku; predvolene selektory z `css`. */
  target?: string
  /** Šírka náhľadu v tomto kroku (vyžaduje `viewport`). */
  width?: number
  /** Prvky, ktoré v kroku prevzali hodnotu vlastnosti od rodiča; strom pri `overlay: "selector"` k nim nakreslí šípku. */
  inherits?: Inherits
}

/** Dedenie v jednom kroku: ktoré prvky a ktorú vlastnosť. */
export interface Inherits {
  selector: string
  prop: string
}

/** Vstup buildera `cssScenario`. */
export interface CssScenarioOptions extends InteractionOptions {
  html: string
  /**
   * Východiskový vzhľad náhľadu (napr. surová tabuľka s okrajmi), ktorý nie je
   * krokom lekcie a v kóde sa neukazuje. Musí byť v `@layer base { … }`:
   * pravidlá krokov (bez vrstvy) ho prebijú a v režime Tailwind ho
   * prebijú utility, takže obe záložky vychádzajú z rovnakého stavu.
   */
  base?: string
  /**
   * Vizualizér pri náhľade: `nth` (poradie súrodencov), `box` (box model),
   * `selector` (zhody selektora), `specificity` (súboj pravidiel), `flex`
   * (osi flexboxu) alebo `grid` (čiary a oblasti mriežky).
   */
  overlay?: OverlayKind
  /** Predvolené sledovanie pre kroky, ktoré nemajú vlastné `watch`. */
  watch?: Watch
  /** Riadky dokumentu pred a po `html`, iba v záložke HTML (napr. `<!DOCTYPE html>` a `<head>`). */
  frame?: { before: string; after: string }
  steps: CssStep[]
}

/** Metadáta kroku pre StepPlayer a panel vysvetlenia. */
export interface StepMeta {
  id: string
  title: string
  explain: string
  math?: string
  changes?: Change[]
  width?: number
  inherits?: Inherits
}

/** Kód troch záložiek, ktoré CSS scenár vie ukázať. */
export interface CssScenarioCode {
  css: CodeVersions
  tailwind: CodeVersions
  html: CodeVersions
}

/**
 * Hotový CSS scenár: zmrazené, serializovateľné dáta. Polia `css`, `classes`,
 * `targets` a `watches` majú jeden prvok na krok; na čítanie slúžia pomocníci
 * `cssAt`, `classesAt`, `targetAt` a `watchAt` z `lib/scenario/css`.
 */
export interface CssScenario {
  kind: "css"
  html: string
  base?: string
  overlay?: OverlayKind
  steps: StepMeta[]
  /** `css[n]`: kumulatívne CSS krokov 0..n. */
  css: string[]
  /** `classes[n]`: kumulatívne Tailwind triedy podľa selektora po kroku n. */
  classes: Record<string, string>[]
  /** `attrs[n]`: atribúty (cesta prvku → meno → hodnota, `null` = odstrániť) po kroku n. */
  attrs: Record<string, Record<string, string | null>>[]
  /** Cesty prvkov, ktoré pridáva niektorý krok (`add`). */
  added: string[]
  /** Zápisy Tailwind tried všetkých krokov (na prepis tried pri úpravách). */
  tw: TwEntry[]
  controls: Control[]
  numbers: NumberRange[]
  toggles: boolean
  container?: string
  switches: ContentSwitch[]
  counters: ContentCounter[]
  viewport?: ViewportOptions
  /** `targets[n]`: selektor, na ktorý sa zamieri pred krokom n. */
  targets: string[]
  /** `watches[n]`: sledovanie kroku n (vlastné alebo predvolené). */
  watches: (Watch | undefined)[]
  code: CssScenarioCode
  /** Má aspoň jeden krok Tailwind triedy? */
  hasTailwind: boolean
}
