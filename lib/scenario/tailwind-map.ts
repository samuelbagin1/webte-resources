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

function pathOf(el: HtmlElement, index: Map<HtmlElement, number>): string {
  const chain = [...el.ancestors, el]
  return [
    "body",
    ...chain.map((e) => `${e.name}:nth-child(${index.get(e)})`),
  ].join(" > ")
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
 */
export function tailwindClassMap(
  html: string,
  classes: Record<string, string>,
  touchedSelectors: readonly string[]
): Record<string, string> {
  const elements = scanElements(html)
  const index = siblingIndex(elements)
  const map: Record<string, string> = {}
  for (const el of elements) {
    if (!touchedSelectors.some((s) => elementMatches(el, s))) continue
    const added = Object.entries(classes)
      .filter(([selector]) => elementMatches(el, selector))
      .flatMap(([, value]) => value.split(/\s+/))
    map[pathOf(el, index)] = [...new Set([...el.classes, ...added])]
      .filter(Boolean)
      .join(" ")
  }
  return map
}
