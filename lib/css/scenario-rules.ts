/** Súťažiace deklarácie z CSS kroku a z atribútu `style` prvku. */

import { parseCss } from "@/lib/scenario/css-parse"

import type { CascadeRule } from "./cascade"
import { splitSelectorList } from "./selector"
import { compareSpecificity, specificityOf } from "./specificity"

/** Pravidlo, ktoré nastavuje sledovanú vlastnosť. */
export interface Declared {
  selector: string
  /** Položky zoznamu `a, b`. */
  items: string[]
  value: string
}

/** Pravidlá kumulatívneho CSS, ktoré nastavujú `prop` (posledná hodnota v bloku). */
export function declarationsOf(css: string, prop: string): Declared[] {
  return parseCss(css, "tabuľa špecificity").flatMap((rule) => {
    const hit = rule.declarations.findLast((d) => d.prop === prop)
    return hit
      ? [
          {
            selector: rule.selector,
            items: splitSelectorList(rule.selector),
            value: hit.value,
          },
        ]
      : []
  })
}

/** Hodnota vlastnosti v texte atribútov (`style="color: green"`). */
export function inlineValue(attrs: string, prop: string): string | null {
  const style = /(?:^|\s)style\s*=\s*(?:"([^"]*)"|'([^']*)')/i.exec(attrs)
  const body = style?.[1] ?? style?.[2]
  if (!body) return null
  const rules = parseCss(`x { ${body} }`, "atribút style")
  return rules[0]?.declarations.findLast((d) => d.prop === prop)?.value ?? null
}

/**
 * Deklarácie, ktoré sa týkajú prvku: `matching` sú položky selektorov, ktoré
 * prvok vyberajú. Zo zoznamu sa počíta najsilnejšia zhodná položka.
 */
export function competingRules(
  declared: readonly Declared[],
  matching: ReadonlySet<string>,
  inline: string | null
): CascadeRule[] {
  const rules: CascadeRule[] = declared.flatMap((d) => {
    const best = d.items
      .filter((i) => matching.has(i))
      .sort((x, y) => compareSpecificity(specificityOf(y), specificityOf(x)))[0]
    return best ? [{ selector: best, value: d.value }] : []
  })
  if (inline) rules.push({ selector: "style", value: inline, inline: true })
  return rules
}
