import { describe, expect, it } from "vitest"

import { compareScenario } from "@/lib/scenario/compare"
import { runCompare } from "@/lib/scenario/compare-fake"

import { porovnanie } from "../content/05-grafika/01-svg-vs-canvas.steps"

const { verify, ...data } = porovnanie

describe("lekcia 5.1", () => {
  it("zobrazený kód dosiahne stavy, ktoré scéna tvrdí", async () => {
    expect(await verify!(data)).toEqual([])
  })

  it("chybné tvrdenie verify nájde", async () => {
    const wrong = compareScenario({
      svg: data.panes![0].source,
      canvas: data.panes![1].source,
      steps: [{ id: "a", title: "A", explain: { svg: "a", canvas: "b", why: "c", use: "d" }, svg: [1], canvas: [1], rows: ["x"], state: { x: 99, circles: 1, zoom: 1 } }],
    })
    const problems = await wrong.verify!(wrong)
    expect(problems).toHaveLength(1)
  })

  it("mierka iba na jednej strane je chyba", () => {
    const { svg, canvas } = data.steps.at(-1)!.state
    expect(runCompare(svg.code, canvas.code, 100).zoom).toBe(4)
    expect(runCompare(svg.code, "", 100).zoom).toBeNaN()
  })

  it("strana bez skriptu sa odmietne", () => {
    expect(() => compareScenario({ svg: "<svg></svg>", canvas: "<canvas></canvas>", steps: [] })).toThrow("<script>")
  })

  it("zvýraznené riadky strán sú tie isté ako v spojenom kóde", () => {
    const all = data.source.split("\n")
    data.steps.forEach((step, i) => {
      const inPanes = data.panes!.flatMap(({ code }) => code.focusAt![i].map((line) => code.lines[line]))
      expect(inPanes).toEqual(step.lines.map((n) => all[n - 1]))
    })
  })

  it("vysvetlenie má v každom kroku štyri časti", () => {
    for (const { explain } of data.steps) {
      expect(explain.match(/\*\*[^*]+:\*\*/g)).toEqual(["**SVG:**", "**Canvas:**", "**Prečo je to tak:**", "**Kedy čo použiť:**"])
    }
  })

  it("kód a panel po krokoch", () => {
    const lines = data.source.split("\n")
    expect(Math.max(...lines.map((l) => l.length))).toBeLessThanOrEqual(38)
    expect(data.steps.length).toBe(4)
    expect(
      data.steps.map((s) => ({ id: s.id, code: s.lines.map((n) => lines[n - 1]), rows: s.rows }))
    ).toMatchSnapshot()
  })
})
