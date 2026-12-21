/**
 * Atribúty pridávané krokmi (inline `style`, `aria-*` …): stav po kroku pre
 * iframe a kód záložky HTML, v ktorom má každý pridaný atribút vlastný riadok.
 */

import type { CodeVersions, LineVersion } from "@/lib/code/line-marks"

import { ScenarioError } from "./errors"
import {
  elementMatches,
  isSupportedSelector,
  scanElements,
  type HtmlElement,
} from "./html-match"
import { elementPaths } from "./tailwind-map"
import type { AttrsBySelector } from "./types"

/** Jeden atribút jedného prvku v jednom kroku. */
interface Entry {
  step: number
  el: HtmlElement
  name: string
  value: string
}

const NAME = /^[a-zA-Z_][\w:.-]*$/

const escape = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/"/g, "&quot;")

function checkName(name: string): void {
  if (!NAME.test(name) || name === "class" || /^on/i.test(name)) {
    throw new ScenarioError(
      `attrs: nepovolený atribút „${name}“ (class patrí do tw, obslužné atribúty on… nie sú povolené).`
    )
  }
}

function collect(
  elements: HtmlElement[],
  steps: readonly (AttrsBySelector | undefined)[]
): Entry[] {
  return steps.flatMap((attrs, step) =>
    Object.entries(attrs ?? {}).flatMap(([selector, values]) => {
      const found = isSupportedSelector(selector)
        ? elements.filter((el) => elementMatches(el, selector))
        : []
      if (found.length === 0) {
        throw new ScenarioError(
          `attrs: selektor „${selector}“ nenašiel v html žiadny prvok.`
        )
      }
      return found.flatMap((el) =>
        Object.entries(values).map(([name, value]) => {
          checkName(name)
          return { step, el, name, value }
        })
      )
    })
  )
}

/** Hodnota atribútu tak, ako je v zdrojovom HTML, alebo `null`. */
export function sourceAttr(attrs: string, name: string): string | null {
  const re = new RegExp(`\\s${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`, "i")
  const hit = re.exec(attrs)
  return hit ? (hit[1] ?? hit[2]) : null
}

/** Hodnota atribútu prvku na ceste `path` v zdrojovom HTML, alebo `null`. */
export function sourceAttrAt(
  html: string,
  path: string,
  name: string
): string | null {
  const elements = scanElements(html)
  const paths = elementPaths(elements)
  const el = elements.find((e) => paths.get(e) === path)
  return el ? sourceAttr(el.otherAttrs, name) : null
}

/** Atribúty po každom kroku: cesta prvku → meno → hodnota (`null` = odstrániť). */
export function attrsByStep(
  html: string,
  steps: readonly (AttrsBySelector | undefined)[]
): Record<string, Record<string, string | null>>[] {
  const elements = scanElements(html)
  const paths = elementPaths(elements)
  const entries = collect(elements, steps)
  return steps.map((_, step) => {
    const out: Record<string, Record<string, string | null>> = {}
    for (const entry of entries) {
      const slot = (out[paths.get(entry.el)!] ??= {})
      if (entry.step <= step) slot[entry.name] = entry.value
      else slot[entry.name] ??= sourceAttr(entry.el.otherAttrs, entry.name)
    }
    return out
  })
}

interface Line {
  text: string
  introducedAt: number
  changedAt: number[]
  previous?: LineVersion[]
}

/** Otvárací tag rozpísaný na riadky: pridané atribúty majú každý svoj riadok. */
function emitTag(el: HtmlElement, own: Entry[], lines: Line[]): void {
  const names = [...new Set(own.map((e) => e.name))]
  let rest = el.otherAttrs
  for (const name of names) {
    rest = rest.replace(
      new RegExp(`\\s${name}\\s*=\\s*("[^"]*"|'[^']*')`, "i"),
      ""
    )
  }
  const cls = el.classes.length ? ` class="${el.classes.join(" ")}"` : ""
  const indent = /^\s*/.exec(lines[lines.length - 1].text)?.[0] ?? ""
  lines[lines.length - 1].text += `<${el.name}${rest}${cls}`
  for (const name of names) {
    const history = own.filter((e) => e.name === name)
    const original = sourceAttr(el.otherAttrs, name)
    const text = (value: string) => `${indent}  ${name}="${escape(value)}"`
    const changes = history.slice(original === null ? 1 : 0)
    const first = original ?? history[0].value
    lines.push({
      text: text(history.at(-1)!.value),
      introducedAt: original === null ? history[0].step : 0,
      changedAt: changes.map((e) => e.step),
      previous: changes.map((e, n) => ({
        until: e.step,
        text: text(n === 0 ? first : changes[n - 1].value),
      })),
    })
  }
  lines.push({ text: `${indent}>`, introducedAt: 0, changedAt: [] })
}

function appendText(text: string, lines: Line[]): void {
  text.split("\n").forEach((part, i) => {
    if (i > 0) lines.push({ text: "", introducedAt: 0, changedAt: [] })
    lines[lines.length - 1].text += part
  })
}

/** Kód záložky HTML, keď kroky pridávajú atribúty. */
export function attrsCodeVersions(
  html: string,
  steps: readonly (AttrsBySelector | undefined)[]
): CodeVersions {
  const elements = scanElements(html)
  const entries = collect(elements, steps)
  const lines: Line[] = [{ text: "", introducedAt: 0, changedAt: [] }]
  let cursor = 0
  for (const el of elements) {
    const own = entries.filter((e) => e.el.start === el.start)
    if (own.length === 0) continue
    appendText(html.slice(cursor, el.start), lines)
    emitTag(el, own, lines)
    cursor = el.end
  }
  appendText(html.slice(cursor), lines)
  return {
    lines: lines.map((l) => l.text),
    introducedAt: lines.map((l) => l.introducedAt),
    changedAt: lines.map((l) => l.changedAt),
    previous: lines.map((l) => l.previous ?? []),
  }
}
