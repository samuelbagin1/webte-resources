"use client"

import { useCallback, useEffect } from "react"

import type { SandboxClient } from "@/lib/sandbox/client"
import { ruleRanges, selectorForLine } from "@/lib/scenario/css-lines"
import type { CodeTabId } from "@/lib/code/tabs"

/** Voľby prepojenia kód ↔ náhľad. */
export type SceneLinkingOptions = {
  client: SandboxClient
  ready: boolean
  /** Aktívna záložka kódu; prepojenie funguje na záložke CSS. */
  active: CodeTabId | undefined
  /** Riadky záložky CSS (finálny kód). */
  cssLines: readonly string[]
  /** Zablikanie riadkov kódu. */
  flash: (lines: readonly number[]) => void
}

/** Cesta prvku a jeho predkov od najbližšieho po najvzdialenejšieho. */
export function pathAncestry(path: string): string[] {
  const parts = path.split(" > ")
  return parts.map((_, i) => parts.slice(0, parts.length - i).join(" > "))
}

/**
 * Obojsmerné prepojenie kódu a náhľadu (PLAN §4, princíp 2):
 * - `onLineHover(i)` zvýrazní v iframe prvky selektora riadku (iba záložka CSS;
 *   v Tailwind a HTML riadok jeden prvok nemá, tam sa nič nezvýrazňuje),
 * - klik na prvok v iframe zablikne pravidlo, ktorého selektor ho zhoduje.
 *   Hľadá sa od kliknutého prvku smerom k predkom, takže klik na text
 *   v `.karta` označí pravidlo `.karta`. Je to najlepšie úsilie: pravidlo bez zhody sa nezvýrazní.
 */
export function useSceneLinking(options: SceneLinkingOptions) {
  const { client, ready, active, cssLines, flash } = options

  const onLineHover = useCallback(
    (line: number | null) => {
      if (!ready) return
      const selector =
        active === "css" && line !== null
          ? selectorForLine(cssLines, line)
          : null
      const off = () => client.highlight("body", "hover", 0).catch(() => 0)
      if (!selector) return void off()
      client.highlight(selector, "hover", 5000).catch(() => 0)
    },
    [client, ready, active, cssLines]
  )

  useEffect(() => {
    if (!ready || active !== "css") return
    const rules = ruleRanges(cssLines)
    return client.on((event) => {
      if (event.type !== "click") return
      void findRule(client, rules, event.path).then((rule) => {
        if (!rule) return
        flash(
          Array.from(
            { length: rule.end - rule.start + 1 },
            (_, i) => rule.start + i
          )
        )
      })
    })
  }, [client, ready, active, cssLines, flash])

  return { onLineHover }
}

async function findRule(
  client: SandboxClient,
  rules: ReturnType<typeof ruleRanges>,
  path: string
) {
  const hits = await Promise.all(
    rules.map((rule) =>
      client
        .query(rule.selector)
        .then((r) => r.paths)
        .catch(() => [] as string[])
    )
  )
  for (const candidate of pathAncestry(path)) {
    const at = hits.findIndex((paths) => paths.includes(candidate))
    if (at >= 0) return rules[at]
  }
  return null
}
