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

/** Predpoveď pred odhalením kroku. */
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
  predict?: Predict
  /** Ručné zvýraznenie riadkov finálneho kódu v danej záložke. */
  focus?: Partial<Record<CodeTabId, LineRange>>
}

/** Krok CSS scenára: pravidlá CSS a voliteľne Tailwind triedy toho istého kroku. */
export interface CssStep extends StepBase {
  /** Pravidlá pridané v tomto kroku (jednoduché `selektor { vlastnosť: hodnota }`). */
  css: string
  /** Tailwind triedy pridané v tomto kroku podľa selektora. */
  tw?: Record<string, string>
  /** Na čo zamieriť pred aplikovaním kroku; predvolene selektory z `css`. */
  target?: string
}

/** Vstup buildera `cssScenario`. */
export interface CssScenarioOptions {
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
   * `selector` (zhody selektora) alebo `specificity` (súboj pravidiel).
   */
  overlay?: OverlayKind
  /** Predvolené sledovanie pre kroky, ktoré nemajú vlastné `watch`. */
  watch?: Watch
  steps: CssStep[]
}

/** Metadáta kroku pre StepPlayer a panel vysvetlenia. */
export interface StepMeta {
  id: string
  title: string
  explain: string
  math?: string
  predict?: Predict
  changes?: Change[]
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
  /** `targets[n]`: selektor, na ktorý sa zamieri pred krokom n. */
  targets: string[]
  /** `watches[n]`: sledovanie kroku n (vlastné alebo predvolené). */
  watches: (Watch | undefined)[]
  code: CssScenarioCode
  /** Má aspoň jeden krok Tailwind triedy? */
  hasTailwind: boolean
}
