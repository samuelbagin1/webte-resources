import { expect, it } from "vitest"

import { nthCode, type NthBlock } from "@/lib/nth-code"

const matched = [false, false, false, true, false, true, false, true]
const code = nthCode({ kind: "nth-child", source: "2n", matched })
const lines = ({ code, marked }: NthBlock) => marked.map((n) => code.split("\n")[n - 1].trim())

it("interné CSS je v HTML, externé vo vlastnom bloku nad ním", () => {
  expect(code.internal[0].code).toContain("  <style>\n    p:nth-child(2n) {")
  expect(code.external.map((b) => b.title)).toEqual(["styly.css", "index.html"])
  expect(code.external[1].code).toContain('href="styly.css"')
})

it("označené riadky sú vybrané odseky vo všetkých zápisoch", () => {
  for (const block of [code.internal[0], code.external[1]]) expect(lines(block)).toEqual(Array(3).fill("<p>Odsek</p>"))
  expect(lines(code.tailwind)).toEqual(Array(3).fill('<p class="nth-[2n]:bg-[#ffe100]">Odsek</p>'))
})
