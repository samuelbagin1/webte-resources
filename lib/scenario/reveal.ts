/**
 * Prvky pridávané krokmi (`add`) a rámec dokumentu (`frame`): v náhľade sa
 * prvok do svojho kroku skrýva atribútom `hidden`, v záložke HTML sú jeho
 * riadky dovtedy stlmené.
 */

import type { CodeVersions } from "@/lib/code/line-marks"

import { ScenarioError } from "./errors"
import {
  elementMatches,
  isSupportedSelector,
  scanElements,
  type HtmlElement,
} from "./html-match"
import { elementPaths } from "./tailwind-map"
import type { CssScenarioOptions, CssStep } from "./types"

interface Added {
  step: number
  el: HtmlElement
  path: string
}

function collect(html: string, steps: CssStep[]): Added[] {
  const elements = scanElements(html)
  const paths = elementPaths(elements)
  return steps.flatMap((s, step) => {
    if (!s.add) return []
    const parts = s.add.split(",").map((p) => p.trim())
    const found = elements.filter((el) =>
      parts.some((p) => isSupportedSelector(p) && elementMatches(el, p))
    )
    if (found.length === 0) {
      throw new ScenarioError(
        `add: selektor „${s.add}“ nenašiel v html žiadny prvok.`
      )
    }
    return found.map((el) => ({ step, el, path: paths.get(el)! }))
  })
}

/** Krok, v ktorom pribudne riadok začínajúci na `offset` (0 = od začiatku). */
function stepAt(added: Added[], offset: number): number {
  const own = added.filter(
    ({ el }) => offset >= el.start && offset < (el.closeEnd ?? el.end)
  )
  return Math.max(0, ...own.map((a) => a.step))
}

/** Atribúty `hidden` po každom kroku a doplnenie `introducedAt` do kódu HTML. */
export function reveals(html: string, steps: CssStep[]) {
  const added = collect(html, steps)
  return {
    paths: added.map((a) => a.path),
    attrs: steps.map((_, n) =>
      Object.fromEntries(
        added.map((a) => [a.path, { hidden: n < a.step ? "" : null }])
      )
    ),
    code(versions: CodeVersions): CodeVersions {
      let offset = 0
      const introducedAt = versions.lines.map((line) => {
        const at = offset + line.length - line.trimStart().length
        offset += line.length + 1
        return stepAt(added, at)
      })
      return { ...versions, introducedAt }
    },
  }
}

/** Obalí kód HTML riadkami dokumentu, ktoré platia od prvého kroku. */
export function framed(
  code: CodeVersions,
  frame: CssScenarioOptions["frame"]
): CodeVersions {
  if (!frame) return code
  const before = frame.before.split("\n")
  const after = frame.after.split("\n")
  const around = <T>(own: T[], filler: () => T) => [
    ...before.map(filler),
    ...own,
    ...after.map(filler),
  ]
  return {
    lines: [...before, ...code.lines, ...after],
    introducedAt: around(code.introducedAt, () => 0),
    changedAt: around(code.changedAt ?? code.lines.map(() => []), () => []),
  }
}
