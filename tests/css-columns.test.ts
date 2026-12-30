import { describe, expect, it } from "vitest"

import { pravidlo, ihrisko } from "@/content/02-css/01-anatomia.steps"
import { ihrisko as boxLab } from "@/content/02-css/05-box-model.ihrisko"
import { codeAt, computeLineMarks, copyTextAt, type CodeVersions } from "@/lib/code/line-marks"
import { editCode } from "@/lib/edit/code"
import { NO_EDITS, setValue } from "@/lib/edit/edits"
import { editedTailwindCode, previewOverride } from "@/lib/edit/override"
import { cssColumns, RULES_AT } from "@/lib/scenario/css-columns"
import { cssScenario } from "@/lib/scenario/css"
import { cssPlayground } from "@/lib/scenario/playground"

const columns = cssColumns(pravidlo)
const last = pravidlo.steps.length - 1

describe("cssColumns", () => {
  it("interné CSS je v značke style, externé v samostatnom bloku nad HTML", () => {
    const [internal] = columns.internal
    expect(copyTextAt(internal.code, last)).toBe(`<head>
  <style>
    p {
      color: blue;
      font-size: 120%;
    }

    h1 {
      color: green;
      text-align: center;
    }

    .poznamka {
      color: darkred;
      background-color: lightyellow;
      padding: 8px 12px;
    }

    h1, .poznamka {
      text-transform: uppercase;
    }
  </style>
</head>
<body>
  <h1>Nadpis stránky</h1>
  <p>Prvý odsek s textom.</p>
  <p>Druhý odsek s textom.</p>
  <p class="poznamka">Poznámka pod textom.</p>
</body>`)
    expect(columns.external.map((b) => b.label)).toEqual(["styly.css", "index.html"])
    expect(copyTextAt(columns.external[0].code, last)).toBe(pravidlo.code.css.lines.join("\n"))
    expect(copyTextAt(columns.external[1].code, 0)).toContain('<link rel="stylesheet" href="styly.css">')
  })

  it("riadky CSS začínajú tam, kde hovorí RULES_AT", () => {
    for (const attach of ["internal", "external"] as const) {
      const { tab, offset } = RULES_AT[attach]
      const block = columns[attach].find((b) => b.id === tab)!
      expect(block.code.lines[offset].trim()).toBe("p {")
    }
  })

  it("v prvom kroku sú nové iba riadky, ktoré krok pridal", () => {
    const fresh = (code: typeof columns.internal[0]["code"]) =>
      codeAt(code, 0).filter((_, i) => computeLineMarks(code, 0)[i].mark === "new").map((l) => l.trim())
    expect(fresh(columns.internal[0].code)).toEqual(["p {", "color: blue;", "}"])
    expect(fresh(columns.external[1].code)).toEqual([])
    expect(fresh(columns.tailwind!.code)).toEqual(["text-[blue]", "text-[blue]", "text-[blue]"])
  })

  it("riadok pozná prvky v náhľade", () => {
    const { code, selectors } = columns.internal[0]
    const at = (text: string) => selectors[code.lines.findIndex((l) => l.trim() === text)]
    expect(at("color: blue;")).toBe("p")
    expect(at("<h1>Nadpis stránky</h1>")).toContain("h1")
    expect(at("<style>")).toBeNull()
  })

  it("posunie ručné zvýraznenie riadkov", () => {
    const focused = cssScenario({
      html: "<p>A</p>",
      steps: [{ id: "a", title: "A", explain: "A.", css: "p { color: red; }", tw: { p: "text-[red]" }, focus: { css: [1, 1] } }],
    })
    expect(cssColumns(focused).internal[0].code.focusAt).toEqual([[3]])
  })

  it("bez tried tw nemá stĺpec s Tailwindom", () => {
    const step = { id: "a", title: "A", explain: "A.", css: "p { color: red; }" }
    expect(cssColumns(cssScenario({ html: "<p>A</p>", steps: [step] })).tailwind).toBeNull()
  })

  it("odmietne scenár s úpravami a s vlastným dokumentom", () => {
    const step = { id: "a", title: "A", explain: "A.", css: "p { color: red; }" }
    const tw = { p: "text-[red]" }
    expect(() => cssColumns(ihrisko)).toThrow("ovládače")
    const frame = { before: "<body>", after: "</body>" }
    expect(() => cssColumns(cssScenario({ html: "<p>A</p>", frame, steps: [{ ...step, tw }] }))).toThrow("frame")
  })

  it("úprava ovládačom zmení hodnotu v oboch stĺpcoch", () => {
    const edits = setValue(NO_EDITS, ".karta", "padding", "24px", "20px")
    const css = editCode(boxLab.code.css, boxLab.css[0], 0, edits).code
    const { classes } = previewOverride(boxLab, 0, edits)!
    const live = cssColumns(boxLab, { css, tailwind: editedTailwindCode(boxLab, 0, classes) })
    const text = (code: CodeVersions) => copyTextAt(code, 0)
    expect(text(live.internal[0].code)).toContain("      padding: 24px;")
    expect(text(live.internal[0].code)).not.toContain("20px")
    expect(text(live.tailwind!.code)).toContain("p-[24px]")
    expect(text(live.tailwind!.code)).not.toContain("p-[20px]")
  })

  it("odmietne ovládač, ktorého hodnota nemá triedu", () => {
    const lab = cssPlayground({
      html: "<p>A</p>",
      css: "p { color: red; }",
      tw: { p: "text-[red]" },
      controls: [{ type: "select", selector: "p", prop: "color", options: ["red", "blue"] }],
    })
    expect(() => cssColumns(lab, lab.code)).toThrow("triedu tw")
  })
})
