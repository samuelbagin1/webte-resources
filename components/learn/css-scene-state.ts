/** Stav náhľadu po kroku (prípadne s úpravami) a jeho odoslanie do iframe. */

import { hasTailwindForm } from "@/lib/edit/controls"
import type { PreviewOverride } from "@/lib/edit/override"
import { sourceAttrAt } from "@/lib/scenario/attrs"
import {
  classesAt,
  cssAt,
  type CssScenario,
  type Watch,
} from "@/lib/scenario/css"
import { tailwindClassMap } from "@/lib/scenario/tailwind-map"

import type { CssSceneOptions } from "./use-css-scene"

/** Východiskové CSS scenára pred CSS krokov (ak ho scenár má). */
export function withBase(base: string | undefined, css: string): string {
  return base ? `${base}\n${css}` : css
}

/** CSS, triedy a atribúty náhľadu po kroku `step`, prípadne s úpravami. */
export function stateAt(
  o: CssSceneOptions,
  step: number,
  override?: PreviewOverride | null
) {
  const { scenario, tailwind } = o
  const last = scenario.steps.length - 1
  const touched = [
    ...Object.keys(classesAt(scenario, last)),
    ...scenario.controls.filter(hasTailwindForm).map((c) => c.selector),
  ]
  const classes = step < 0 ? {} : classesAt(scenario, step)
  const css = step < 0 ? "" : cssAt(scenario, step)
  return {
    css: override?.css ?? css,
    map: tailwindClassMap(
      scenario.html,
      classes,
      touched,
      override?.classes
    ),
    // Pred prvým krokom sa atribúty vracajú na hodnoty zo zdrojového HTML.
    attrs: attrsBefore(scenario, step),
    tailwind,
  }
}

/** Atribúty po kroku `step`; `-1` je stav pred prvým krokom. */
function attrsBefore(scenario: CssScenario, step: number) {
  if (step >= 0) return scenario.attrs[step]
  return Object.fromEntries(
    Object.entries(scenario.attrs[0]).map(([path, values]) => [
      path,
      Object.fromEntries(
        Object.keys(values).map((name) => [
          name,
          sourceAttrAt(scenario.html, path, name),
        ])
      ),
    ])
  )
}

/**
 * Pošle do náhľadu stav po kroku `step` (−1 = pred prvým krokom), prípadne s
 * úpravami; vtedy sa zmeny rátajú voči stavu kroku bez nich.
 */
export function push(
  o: CssSceneOptions,
  step: number,
  watch?: Watch | Watch[],
  override?: PreviewOverride
) {
  const { css, map, attrs } = stateAt(o, step, override)
  const before = override && stateAt(o, step)
  const own = Object.keys(attrs).length > 0 ? attrs : undefined
  const extra = !!own || !!before
  if (o.tailwind) {
    return extra
      ? o.client.setClasses(map, watch, { attrs: own, from: before?.map })
      : o.client.setClasses(map, watch)
  }
  const sheet = withBase(o.scenario.base, css)
  const from = before && withBase(o.scenario.base, before.css)
  return extra
    ? o.client.patchCss(sheet, watch, { attrs: own, from })
    : o.client.patchCss(sheet, watch)
}
