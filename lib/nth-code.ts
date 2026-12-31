/** Kód ukážky „Vyskúšaj nth-child“: HTML s CSS (interné alebo externé) a HTML s Tailwindom. */

import { KIND_VARIANT } from "@/lib/nth-explain"
import { SAMPLE_TAGS, type PlaygroundKind } from "@/lib/nth-sample"
import type { CssAttach } from "@/lib/scenario/css-columns"

/** Farba vybraných odsekov v kóde aj v ukážke. */
export const NTH_COLOR = "#ffe100"

/** Jeden blok kódu; `marked` sú riadky vybraných prvkov, od 1. */
export type NthBlock = { title: string; lang: "css" | "html"; code: string; marked: number[] }

type Choice = { kind: PlaygroundKind; source: string; matched: readonly boolean[] }

/** HTML blok: hlavička a `body` so súrodencami; vybrané prvky sú označené. */
function page(title: string, head: string[], matched: readonly boolean[], pClass = ""): NthBlock {
  const items = SAMPLE_TAGS.map((tag) => (tag === "p" ? `  <p${pClass}>Odsek</p>` : "  <h4>Nadpis</h4>"))
  const first = head.length + 2
  return {
    title,
    lang: "html",
    code: [...head, "<body>", ...items, "</body>"].join("\n"),
    marked: matched.flatMap((hit, i) => (hit ? [first + i] : [])),
  }
}

/** Ľavý stĺpec podľa pripojenia CSS a pravý stĺpec s triedou na každom `p`. */
export function nthCode({ kind, source, matched }: Choice): Record<CssAttach, NthBlock[]> & { tailwind: NthBlock } {
  const rule = [`p:${kind}(${source}) {`, `  background-color: ${NTH_COLOR};`, "}"]
  const style = ["<head>", "  <style>", ...rule.map((line) => `    ${line}`), "  </style>", "</head>"]
  const link = ["<head>", '  <link rel="stylesheet" href="styly.css">', "</head>"]
  return {
    internal: [page("HTML s CSS", style, matched)],
    external: [
      { title: "styly.css", lang: "css", code: rule.join("\n"), marked: [] },
      page("index.html", link, matched),
    ],
    tailwind: page("HTML s Tailwindom", [], matched, ` class="${KIND_VARIANT[kind]}-[${source}]:bg-[${NTH_COLOR}]"`),
  }
}
