import { describe, expect, it } from "vitest"

import { markedLines } from "@/lib/code/marked-lines"
import {
  HIDE_WAYS,
  hideCss,
  hideHtml,
  hideReader,
  hideTailwind,
} from "@/lib/css/hide-ways"

describe("spôsoby skrytia", () => {
  it.each(HIDE_WAYS)(
    "$label zvýrazní skrytie v oboch zápisoch",
    ({ id, mark }) => {
      const left = `${hideCss(id)}\n${hideHtml(id)}`
      const count = (code: string) =>
        markedLines(code, mark).filter(Boolean).length
      expect([count(left), count(hideTailwind(id))]).toEqual(
        id === "none" ? [0, 0] : [1, 1]
      )
      expect(
        `${left}\n${hideTailwind(id)}`
          .split("\n")
          .every((line) => line.length <= 40)
      ).toBe(true)
    }
  )

  it("čítačka vynechá skryté tlačidlo, pri aria-hidden iba hviezdičku", () => {
    expect(hideReader("display")).toBe("Zrušiť, tlačidlo")
    expect(hideReader("opacity")).toContain("★ Uložiť")
    expect(hideReader("aria")).toBe("Uložiť, tlačidlo · Zrušiť, tlačidlo")
  })
})
