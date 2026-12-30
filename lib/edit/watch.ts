/** Čo sledovať pri úpravách: sledovanie kroku a upravené vlastnosti. */

import { splitSelectorList } from "@/lib/css/selector"
import { parseCss, plainSelector, ruleKey } from "@/lib/scenario/css-parse"
import type { Watch } from "@/lib/scenario/types"

import { parseKey, type Edits } from "./edits"

/** Upravené deklarácie; vypnuté pravidlo znamená všetky jeho vlastnosti. */
function touched(css: string, edits: Edits) {
  const rules = parseCss(css, "úpravy")
  return [...Object.keys(edits.values), ...edits.off].flatMap((key) => {
    const { selector, prop } = parseKey(key)
    if (prop) return [{ selector, prop }]
    const rule = rules.find((r) => ruleKey(r) === selector)
    return (rule?.declarations ?? []).map((d) => ({ selector, prop: d.prop }))
  })
}

/**
 * Sledovania úprav: upravené vlastnosti sú prvé, sledovanie kroku ich dopĺňa
 * (napr. šírka boxu po zmene paddingu).
 */
export function editWatches(css: string, edits: Edits, step?: Watch): Watch[] {
  const watches: Watch[] = []
  const add = (selector: string, prop: string) => {
    let watch = watches.find((w) => w.selector === selector)
    if (!watch) watches.push((watch = { selector, props: [] }))
    if (!watch.props.includes(prop)) watch.props.push(prop)
  }
  for (const { selector, prop } of touched(css, edits))
    add(plainSelector(selector), prop)
  // Zoznam selektorov sa sleduje po položkách, aby upravený prvok nemal dva riadky.
  for (const selector of step ? splitSelectorList(step.selector) : [])
    for (const prop of step!.props) add(selector, prop)
  return watches
}
