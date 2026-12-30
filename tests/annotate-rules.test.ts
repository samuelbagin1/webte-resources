import { expect, it } from "vitest"

import { annotateRules } from "@/lib/css/annotate-rules"

it("pridá komentár nad pravidlo a vráti jeho riadky", () => {
  const css = ".a { color: red; }\n\n.a\\! { color: blue !important; }"
  expect(annotateRules(css, [{ selector: ".a\\!", text: "vyhráva" }])).toEqual({
    code: ".a { color: red; }\n\n/* vyhráva */\n.a\\! { color: blue !important; }",
    marked: [3, 4],
  })
  expect(annotateRules(css, [])).toEqual({ code: css, marked: [] })
})
