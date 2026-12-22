import { describe, expect, it } from "vitest"

import { compareScenario } from "@/lib/scenario/compare"

import { porovnanie } from "../content/05-grafika/01-svg-vs-canvas.steps"

const { verify, ...data } = porovnanie

describe("lekcia 5.1", () => {
  it("zobrazený kód dosiahne stavy, ktoré scéna tvrdí", async () => {
    expect(await verify!(data)).toEqual([])
  })

  it("chybné tvrdenie verify nájde", async () => {
    const wrong = compareScenario({
      html: data.html!,
      code: data.source,
      steps: [{ id: "a", title: "A", explain: "B", lines: [1, 2], rows: ["x"], state: { x: 99, circles: 1, zoom: 1, listeners: false } }],
    })
    const problems = await wrong.verify!(wrong)
    expect(problems).toHaveLength(1)
  })

  it("kód a panel po krokoch", () => {
    const lines = data.source.split("\n")
    expect(Math.max(...lines.map((l) => l.length))).toBeLessThanOrEqual(38)
    expect(data.steps.length).toBeGreaterThanOrEqual(4)
    expect(
      data.steps.map((s) => ({ id: s.id, code: s.lines.map((n) => lines[n - 1]), rows: s.rows }))
    ).toMatchSnapshot()
  })
})
