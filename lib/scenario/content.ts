/**
 * Prepínače a počítadlá obsahu ihriska: zapnutie textu navyše, zmena počtu
 * položiek alebo pridanie pravidla. Selektory sa pri builde preložia na cesty
 * prvkov, takže za behu ide iba o atribúty a CSS.
 */

import { sourceAttr } from "./attrs"
import { ScenarioError } from "./errors"
import {
  elementMatches,
  isSupportedSelector,
  scanElements,
  type HtmlElement,
} from "./html-match"
import { elementPaths } from "./tailwind-map"
import type {
  ContentCounter,
  ContentSwitch,
  CounterOption,
  CssScenario,
  SwitchOption,
} from "./types"

/** Atribúty podľa cesty prvku; `null` atribút odstráni. */
export type PathAttrs = Record<string, Record<string, string | null>>

function select(html: string, selector: string, where: string) {
  const elements = scanElements(html)
  const paths = elementPaths(elements)
  const found = isSupportedSelector(selector)
    ? elements.filter((el) => elementMatches(el, selector))
    : []
  if (found.length === 0) {
    throw new ScenarioError(
      `${where}: selektor „${selector}“ nenašiel v html žiadny prvok.`
    )
  }
  return found.map((el: HtmlElement) => ({ el, path: paths.get(el)! }))
}

/** Hodnota zo zdrojového HTML; atribút bez hodnoty (`hidden`) je `""`. */
function sourceValue(attrs: string, name: string): string | null {
  const bare = new RegExp(`\\s${name}(\\s|$)`, "i")
  return sourceAttr(attrs, name) ?? (bare.test(attrs) ? "" : null)
}

/** Preloží prepínač: atribúty po zapnutí (`on`) a zo zdrojového HTML (`off`). */
export function buildSwitch(html: string, option: SwitchOption): ContentSwitch {
  const on: PathAttrs = {}
  const off: PathAttrs = {}
  for (const [selector, values] of Object.entries(option.attrs ?? {})) {
    for (const { el, path } of select(html, selector, "switches")) {
      for (const [name, value] of Object.entries(values)) {
        ;(on[path] ??= {})[name] = value
        ;(off[path] ??= {})[name] = sourceValue(el.otherAttrs, name)
      }
    }
  }
  const { label, css, tw } = option
  return { label, css, tw, on, off }
}

/** Preloží počítadlo: cesty prvkov v poradí dokumentu. */
export function buildCounter(
  html: string,
  option: CounterOption
): ContentCounter {
  const paths = select(html, option.selector, "counters").map((x) => x.path)
  const { label, min = 1, initial = paths.length } = option
  if (min < 0 || initial < min || initial > paths.length) {
    throw new ScenarioError(
      `counters: ${option.selector} potrebuje 0 ≤ min ≤ initial ≤ ${paths.length}.`
    )
  }
  return { label, min, initial, paths }
}

type Content = Pick<CssScenario, "switches" | "counters">
type Flags = Readonly<Record<string, number>>

/** Atribúty všetkých prepínačov a počítadiel pre daný stav. */
export function contentAttrs(content: Content, flags: Flags): PathAttrs {
  const out: PathAttrs = {}
  content.counters.forEach((counter, i) => {
    const count = flags[`c${i}`] ?? counter.initial
    counter.paths.forEach((path, n) => {
      out[path] = { ...out[path], hidden: n < count ? null : "" }
    })
  })
  content.switches.forEach((s, i) => {
    for (const [path, values] of Object.entries(flags[`s${i}`] ? s.on : s.off))
      out[path] = { ...out[path], ...values }
  })
  return out
}

/** CSS zapnutých prepínačov. */
export function contentCss(content: Content, flags: Flags): string {
  return content.switches
    .flatMap((s, i) => (flags[`s${i}`] && s.css ? [s.css] : []))
    .join("\n\n")
}

/** Tailwind triedy zapnutých prepínačov podľa selektora. */
export function contentClasses(
  content: Content,
  flags: Flags
): Record<string, string> {
  const out: Record<string, string> = {}
  content.switches.forEach((s, i) => {
    if (!flags[`s${i}`]) return
    for (const [selector, classes] of Object.entries(s.tw ?? {}))
      out[selector] = out[selector] ? `${out[selector]} ${classes}` : classes
  })
  return out
}
