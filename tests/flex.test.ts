import { describe, expect, it } from "vitest"

import {
  containerCss,
  containerExplain,
  containerTailwind,
  type ContainerState,
} from "@/lib/css/flex-container"
import {
  autoCss,
  autoExplain,
  autoTailwind,
  growCss,
  growExplain,
  growTailwind,
  FIT_PX,
  nowrapExplain,
  wrapCss,
  wrapExplain,
  wrapTailwind,
} from "@/lib/css/flex-items"

const row: ContainerState = {
  direction: "row",
  justify: "center",
  align: "stretch",
  gap: 8,
}
const one = { inner: 312, rows: 1, overflow: false }

describe("kontajner", () => {
  it("kód má zvolené hodnoty v oboch zápisoch", () => {
    const state: ContainerState = {
      direction: "column",
      justify: "space-between",
      align: "flex-end",
      gap: 16,
    }
    expect(containerCss(state)).toContain(
      "flex-direction: column;\n  justify-content: space-between;\n  align-items: flex-end;\n  gap: 16px;"
    )
    expect(containerTailwind(state)).toContain(
      "flex flex-col justify-between\n  items-end gap-4 h-60"
    )
  })

  it("to isté zarovnanie má pri column iný smer", () => {
    expect(containerExplain(row)).toContain("v strede vodorovne")
    expect(containerExplain({ ...row, direction: "column" })).toContain(
      "v strede zvisle"
    )
    expect(containerExplain({ ...row, direction: "column" })).toContain(
      "na celú šírku"
    )
  })

  it("nulový gap sa nevysvetľuje", () => {
    expect(containerExplain({ ...row, gap: 0 })).not.toContain("`gap`")
  })
})

describe("flex-wrap", () => {
  const off = { keepLogo: false, fill: false }

  it("nowrap: vysvetlenie vychádza z nameraných šírok", () => {
    expect(
      nowrapExplain(false, { ...one, widths: [72, 72, 72, 72] })
    ).toContain("z 96 na 72 px")
    expect(nowrapExplain(true, { ...one, widths: [96, 64, 64, 64] })).toContain(
      "zmenšili na 64 px"
    )
    expect(
      nowrapExplain(false, { ...one, overflow: true, widths: [42, 52, 46, 60] })
    ).toMatch(/42 až 60 px.*pretŕčajú/)
    expect(
      nowrapExplain(false, { ...one, widths: [96, 96, 96, 96] })
    ).toContain("netreba nič zmenšiť")
  })

  it("wrap: vysvetlenie závisí od počtu riadkov", () => {
    const widths = [96, 96, 96, 96]
    expect(wrapExplain(false, { ...one, rows: 2, widths })).toContain(
      "Riadky sú 2"
    )
    expect(wrapExplain(true, { ...one, rows: 2, widths })).toContain(
      "vyplnia celú šírku"
    )
    expect(wrapExplain(false, { ...one, widths })).toContain(
      "netreba nič zalomiť"
    )
  })

  it("políčka pridajú deklaráciu iba svojej ukážke", () => {
    expect(wrapCss(off)).not.toMatch(/shrink|grow/)
    expect(wrapCss({ keepLogo: true, fill: true })).toContain(
      ".nowrap .logo { flex-shrink: 0; }\n.wrap .polozka { flex-grow: 1; }"
    )
    const html = wrapTailwind({ keepLogo: true, fill: true })
    expect(html.match(/shrink-0/g)).toHaveLength(1)
    expect(html.match(/w-24 grow/g)).toHaveLength(4)
  })

  it("hranica je súčet šírok a medzier", () => {
    expect(FIT_PX).toBe(408)
  })
})

describe("flex-grow", () => {
  it("delí voľné miesto, pri nulovom základe celé", () => {
    expect(growExplain({ grow: [1, 1, 2], basis0: false }, 456)).toContain(
      "Voľné miesto (200 px) sa rozdelí v pomere 1 : 1 : 2"
    )
    expect(growExplain({ grow: [1, 1, 1], basis0: true }, 456)).toMatch(
      /celé miesto \(440 px\).*`flex: 1`/
    )
    expect(growExplain({ grow: [0, 0, 0], basis0: false }, 456)).toContain(
      "Žiadna položka nerastie"
    )
  })

  it("kód má šírky aj podiely", () => {
    const state = { grow: [0, 1, 2], basis0: true }
    expect(growCss(state)).toContain(".b { width: 80px; flex-grow: 1; }")
    expect(growTailwind(state)).toContain(
      '<div class="w-30 grow-2 basis-0">C</div>'
    )
  })
})

describe("margin-left: auto", () => {
  it("dostane ho iba zvolená položka", () => {
    expect(autoCss("žiadna")).not.toContain("margin")
    expect(autoCss("Kontakt")).toContain(".kontakt {\n  margin-left: auto;")
    expect(autoTailwind("Domov").match(/ml-auto/g)).toHaveLength(1)
    expect(autoExplain("Domov")).toContain("naľavo od položky Domov")
  })
})
