/** HTML kód postavenej stránky (kód, ktorý stavebnica ukazuje naživo). */

import type { Block, BuilderTag } from "./builder"

const TEXT: Partial<Record<BuilderTag, string>> = {
  h1: "Nadpis stránky",
  h2: "Nadpis časti",
  h3: "Podnadpis",
  p: "Text odseku.",
  span: "úsek textu",
  address: "kontakt@example.com",
}

function lines(block: Block, depth: number): string[] {
  const pad = "  ".repeat(depth)
  const { tag, children } = block
  if (children.length === 0) {
    return [`${pad}<${tag}>${TEXT[tag] ?? ""}</${tag}>`]
  }
  return [
    `${pad}<${tag}>`,
    ...children.flatMap((c) => lines(c, depth + 1)),
    `${pad}</${tag}>`,
  ]
}

/** `<body>` s blokmi, odsadený po dvoch medzerách. */
export function toHtml(blocks: readonly Block[]): string {
  if (blocks.length === 0) return "<body>\n</body>"
  return ["<body>", ...blocks.flatMap((b) => lines(b, 1)), "</body>"].join("\n")
}
