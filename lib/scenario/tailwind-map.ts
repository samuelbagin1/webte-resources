/**
 * Mapa tried pre `setClasses` v režime Tailwind.
 *
 * `set-classes` v iframe nahrádza celý atribút `class`. Keby sme poslali iba
 * triedy zo scenára, prvok by prišiel o pôvodné triedy z HTML (napr. `karta`)
 * a ďalšie selektory by ho už nenašli. Preto sa pre každý dotknutý prvok
 * poskladá pôvodné + scenárové triedy a prvok sa adresuje stabilnou cestou
 * (rovnaký tvar ako `cssPath` v iframe: `body > div:nth-child(1)`).
 */

import { elementMatches, scanElements, type HtmlElement } from "./html-match"
import { mergeClasses, splitClasses } from "./tailwind-merge"

function pathOf(el: HtmlElement, index: Map<HtmlElement, number>): string {
  const chain = [...el.ancestors, el]
  return [
    "body",
    ...chain.map((e) => `${e.name}:nth-child(${index.get(e)})`),
  ].join(" > ")
}

/** Cesta každého prvku (rovnaký tvar ako `cssPath` v iframe). */
export function elementPaths(
  elements: HtmlElement[]
): Map<HtmlElement, string> {
  const index = siblingIndex(elements)
  return new Map(elements.map((el) => [el, pathOf(el, index)]))
}

/** Poradie každého prvku medzi súrodencami (od 1), ako ho počíta `:nth-child`. */
function siblingIndex(elements: HtmlElement[]): Map<HtmlElement, number> {
  const counts = new Map<HtmlElement | null, number>()
  const index = new Map<HtmlElement, number>()
  for (const el of elements) {
    const parent = el.ancestors[el.ancestors.length - 1] ?? null
    const n = (counts.get(parent) ?? 0) + 1
    counts.set(parent, n)
    index.set(el, n)
  }
  return index
}

/**
 * Z kumulatívnych tried kroku (`selektor → triedy`) vyrobí mapu `cesta → triedy`
 * s pôvodnými triedami prvku vpredu. Prázdne `classes` dá pôvodné triedy
 * všetkých prvkov, ktoré scenár niekedy upravuje (stav „pred prvým krokom“).
 * `overrides` (úpravy používateľa) nahradia triedy rovnakej skupiny vlastností.
 */
export function tailwindClassMap(
  html: string,
  classes: Record<string, string>,
  touchedSelectors: readonly string[],
  overrides: Record<string, string> = {}
): Record<string, string> {
  const elements = scanElements(html)
  const index = siblingIndex(elements)
  const map: Record<string, string> = {}
  for (const el of elements) {
    if (!touchedSelectors.some((s) => elementMatches(el, s))) continue
    const added = Object.entries(classes)
      .filter(([selector]) => elementMatches(el, selector))
      .flatMap(([, value]) => value.split(/\s+/))
    map[pathOf(el, index)] = withOverrides(
      [...new Set([...el.classes, ...added])].filter(Boolean),
      classesFor(el, overrides)
    ).join(" ")
  }
  return map
}

function classesFor(el: HtmlElement, map: Record<string, string>): string[] {
  return Object.entries(map)
    .filter(([selector]) => elementMatches(el, selector))
    .flatMap(([, value]) => splitClasses(value))
}

function withOverrides(classes: string[], overrides: string[]): string[] {
  if (overrides.length === 0) return classes
  return mergeClasses([
    { step: 0, classes },
    { step: 1, classes: overrides },
  ]).map((m) => m.cls)
}
