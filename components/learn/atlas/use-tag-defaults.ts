import { useEffect, useState } from "react"

import { toChangeRows, type ChangeRows } from "@/lib/diff/style-diff"
import type { TagInfo } from "@/lib/scenario/tags"

import { useSandbox } from "../sandbox/use-sandbox"
import { markCss } from "./demo-doc"

/** Vlastnosti, v ktorých sa predvolené štýly prvkov zvyčajne líšia. */
export const DEFAULT_PROPS = [
  "display",
  "font-size",
  "font-weight",
  "font-style",
  "font-family",
  "margin-top",
  "margin-bottom",
  "margin-left",
  "padding-left",
  "text-decoration-line",
  "vertical-align",
  "white-space",
  "background-color",
  "color",
  "border-top-style",
]

/**
 * Vykreslí ukážku s porovnávacím `div` v izolovanom iframe bez CSS a vráti
 * vypočítané vlastnosti, v ktorých sa prvok od `div` líši.
 */
export function useTagDefaults(tag: TagInfo) {
  const sandbox = useSandbox({ tailwind: false })
  const { client, ready, generation } = sandbox
  const [result, setResult] = useState<{ name: string; rows: ChangeRows }>()

  useEffect(() => {
    if (!ready || !tag.demo) return
    let alive = true
    async function run() {
      await client.render(`${tag.demo}<div data-ref>text</div>`, "", false)
      const [own] = await client.measure(tag.name, DEFAULT_PROPS)
      const [ref] = await client.measure("[data-ref]", DEFAULT_PROPS)
      // Zvýraznenie až po meraní, inak by sa rátalo k predvolenému štýlu.
      if (tag.mark) await client.patchCss(markCss(tag.mark))
      if (!alive || !own?.styles || !ref?.styles) return
      const items = DEFAULT_PROPS.map((prop) => ({
        selector: tag.name,
        prop,
        before: ref.styles![prop],
        after: own.styles![prop],
      })).filter((i) => i.before !== i.after)
      setResult({ name: tag.name, rows: toChangeRows(items, { max: 10 }) })
    }
    // Iframe sa môže zavrieť skôr, než odpovie.
    run().catch(() => {})
    return () => {
      alive = false
    }
  }, [client, ready, generation, tag])

  return {
    sandbox,
    rows: result?.name === tag.name ? result.rows : null,
  }
}
