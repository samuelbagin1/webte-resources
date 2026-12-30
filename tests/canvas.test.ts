import { describe, expect, it } from "vitest"

import { describeCanvas } from "@/lib/canvas/describe"
import { formatAngle, formatPoint } from "@/lib/canvas/format"
import { arcSweep } from "@/lib/canvas/geometry"
import { segmentsOf } from "@/lib/canvas/path"
import { runCanvas } from "@/lib/canvas/run"
import { defaultsOf } from "@/lib/canvas/template"
import { activeHandles, activeParams, canvasFrame, canvasScenario, type CanvasScenario } from "@/lib/scenario/canvas"
import { summarize, pointAt, verdict, AREA, RUNS } from "@/lib/perf/points"

import { cesta, ihrisko, prechody, text } from "../content/05-grafika/02-kreslime-na-canvas.steps"

const size = { width: 300, height: 200 }
const run = (body: string) =>
  runCanvas(`const ctx = document.querySelector("canvas").getContext("2d");\n${body}`, size).state
const kinds = (body: string) => segmentsOf(run(body)).map((s) => s.kind)

describe("model cesty podľa špecifikácie", () => {
  it("moveTo nezačne úsečku a lineTo bez podcesty iba nastaví pero", () => {
    expect(kinds("ctx.moveTo(10, 10)")).toEqual([])
    expect(kinds("ctx.lineTo(10, 10)")).toEqual([])
    expect(run("ctx.lineTo(10, 10)").pen).toEqual([10, 10])
  })

  it("beginPath zahodí cestu, stroke a fill ju nechajú", () => {
    expect(kinds("ctx.moveTo(0, 0); ctx.lineTo(1, 1); ctx.beginPath()")).toEqual([])
    for (const method of ["stroke", "fill"]) {
      const state = run(`ctx.moveTo(0, 0); ctx.lineTo(9, 0); ctx.lineTo(9, 9); ctx.${method}()`)
      // Implicitné uzavretie pri `fill` do cesty nič nepridá.
      expect(segmentsOf(state).map((s) => [s.kind, s.painted])).toEqual([["line", true], ["line", true]])
      expect(state.pen).toEqual([9, 9])
    }
  })

  it("arc sa spojí s perom úsečkou, bez pera nie", () => {
    expect(kinds("ctx.moveTo(0, 0); ctx.arc(50, 50, 10, 0, Math.PI)")).toEqual(["connect", "arc"])
    expect(kinds("ctx.arc(50, 50, 10, 0, Math.PI)")).toEqual(["arc"])
    // Pero už stojí na začiatku oblúka, úsečka nulovej dĺžky sa neukazuje.
    expect(kinds("ctx.moveTo(60, 50); ctx.arc(50, 50, 10, 0, Math.PI)")).toEqual(["arc"])
  })

  it("closePath sa vráti na začiatok podcesty a začne tam ďalšiu", () => {
    const state = run("ctx.moveTo(5, 5); ctx.lineTo(9, 5); ctx.lineTo(9, 9); ctx.closePath()")
    expect(state.pen).toEqual([5, 5])
    expect(state.path).toHaveLength(2)
    expect(run("ctx.closePath()").path).toEqual([])
  })

  it("smer oblúka a celá kružnica", () => {
    const P = Math.PI
    expect(arcSweep(0, P, false)).toBeCloseTo(P)
    expect(arcSweep(0, P, true)).toBeCloseTo(-P)
    expect(arcSweep(0, 2 * P, false)).toBeCloseTo(2 * P)
    expect(arcSweep(0, 2 * P, true)).toBeCloseTo(0)
    expect(arcSweep(P, P / 2, false)).toBeCloseTo(1.5 * P)
  })

  it("transformácia platí pre ďalšie volania; save a restore neukladajú cestu", () => {
    const state = run(`ctx.fillRect(0, 0, 5, 5); ctx.save(); ctx.translate(100, 50);
      ctx.rotate(Math.PI / 2); ctx.scale(2, 2); ctx.moveTo(10, 0); ctx.fillStyle = "red"; ctx.restore()`)
    expect(state.painted).toHaveLength(1)
    expect(state.pen![0]).toBeCloseTo(100)
    expect(state.pen![1]).toBeCloseTo(70)
    expect(state.matrix).toEqual([1, 0, 0, 1, 0, 0])
    expect(state.style.fillStyle).toBe("#000000")
    expect(state.path).toHaveLength(1)
  })

  it("popis plátna a zápisy", () => {
    const state = run("ctx.moveTo(1, 2); ctx.lineTo(3, 4)")
    expect(describeCanvas(state)).toBe("Plátno 300 × 200. Nič nie je nakreslené. Nenakreslená cesta: 1 úsečka. Pero: (3, 4).")
    expect([formatAngle(0), formatAngle(Math.PI / 2), formatAngle(1.5 * Math.PI), formatAngle(2 * Math.PI)]).toEqual(["0", "π/2", "3π/2", "2π"])
    expect(formatPoint([1.5, 2])).toBe("(1,5; 2)")
  })
})

const panel = (scenario: CanvasScenario) =>
  scenario.steps.map((step, i) => {
    const frame = canvasFrame(scenario, i, defaultsOf(scenario.params))
    const added = frame.code.lines.filter((_, line) => step.lines.includes(line + 1))
    return { id: step.id, code: added, rows: frame.rows }
  })

describe("scény lekcie 5.2", () => {
  it.each([["cesta", cesta], ["prechody", prechody], ["text", text]])("kód a panel: %s", (_, scenario) => {
    expect(panel(scenario)).toMatchSnapshot()
    expect(scenario.steps.length).toBeGreaterThanOrEqual(4)
    expect(scenario.steps.length).toBeLessThanOrEqual(9)
    const { lines } = canvasFrame(scenario, 0, defaultsOf(scenario.params)).code
    expect(Math.max(...lines.map((l) => l.length))).toBeLessThanOrEqual(36)
  })

  it("výpisy idú v poradí kódu: nastavenie pred kreslením", () => {
    const rows = panel(text).at(-1)!.rows
    expect(rows).toEqual([
      "restore(): sústava späť, počiatok (0, 0), otočenie 0°, mierka 1",
      "plátno: nakreslený obdĺžnik (0, 0) 60 × 30, čierna",
    ])
    for (const scenario of [cesta, prechody, text]) {
      for (const step of panel(scenario)) expect(step.rows.filter((r) => r.startsWith("plátno: "))).toHaveLength(1)
    }
  })

  it("každá voľba ovládača dá spustiteľný kód", () => {
    for (const scenario of [cesta, text, ihrisko]) {
      for (const [name, param] of Object.entries(scenario.params)) {
        const values = param.type === "choice" ? param.options : [param.min, param.max]
        for (const value of values) {
          expect(() => canvasFrame(scenario, scenario.steps.length - 1, { ...defaultsOf(scenario.params), [name]: value })).not.toThrow()
        }
      }
    }
  })

  it("opačný smer oblúka nakreslí hornú polovicu", () => {
    const top = (ccw: string) =>
      Math.min(...segmentsOf(canvasFrame(cesta, 6, { smer: ccw }).run.state).find((s) => s.kind === "arc")!.points.map((p) => p[1]))
    expect(top("false")).toBeCloseTo(135)
    expect(top("true")).toBeCloseTo(95)
  })

  it("ovládače a úchyty sa objavia až so svojimi riadkami", () => {
    expect(activeParams(cesta, 0)).toEqual([])
    expect(activeParams(cesta, 6)).toEqual(["smer"])
    expect(activeHandles(prechody, 0).map((h) => h.mark)).toEqual(["P0", "P1"])
    expect(activeHandles(prechody, 3).map((h) => h.mark)).toEqual(["P0", "P1"])
  })

  it("úchyty novej skupiny nahradia predošlé", () => {
    const number = (label: string) => ({ type: "number" as const, label, value: 10, min: 0, max: 20 })
    const step = { title: "A", explain: "B" }
    const scenario = canvasScenario({
      code: 'const ctx = document.querySelector("canvas").getContext("2d");\nctx.moveTo({{a}}, {{b}});\nctx.lineTo({{c}}, {{d}});',
      params: { a: number("a"), b: number("b"), c: number("c"), d: number("d") },
      handles: [
        { group: "prva", label: "Prvý", mark: "P0", x: "a", y: "b" },
        { group: "druha", label: "Druhý", mark: "S0", x: "c", y: "d" },
      ],
      steps: [{ ...step, id: "a", lines: [1, 2] }, { ...step, id: "b", lines: [3] }],
    })
    expect(activeHandles(scenario, 0).map((h) => h.mark)).toEqual(["P0"])
    expect(activeHandles(scenario, 1).map((h) => h.mark)).toEqual(["S0"])
  })

  it("chybný scenár zlyhá pri zostavení", () => {
    const step = { id: "a", title: "A", explain: "B", lines: [1] }
    expect(() => canvasScenario({ code: "ctx.stroke()", steps: [step] })).toThrow(/krok „a“/)
    expect(() => canvasScenario({ code: "1", steps: [{ ...step, lines: [2] }] })).toThrow(/lines/)
  })
})

describe("meranie bodov", () => {
  it("priemer, najdlhší rozostup a body v ploche", () => {
    expect(summarize([100])).toBeNull()
    expect(summarize([0, 20, 80, 100])).toEqual({ fps: 30, longest: 60 })
    const [x, y] = pointAt(9999, 10000, 3, 0)
    expect(x).toBeGreaterThan(0)
    expect(x).toBeLessThan(AREA.width)
    expect(y).toBeLessThan(AREA.height)
  })

  it("pri každom počte beží najprv SVG, potom canvas", () => {
    expect(RUNS.map((r) => `${r.kind} ${r.count}`)).toEqual([
      "svg 1000", "canvas 1000", "svg 5000", "canvas 5000", "svg 10000", "canvas 10000",
    ])
  })

  it("veta s výsledkom berie najväčší počet s oboma stranami", () => {
    const run = (kind: "svg" | "canvas", count: number, fps: number) => ({ kind, count, fps, longest: 0 })
    const small = [run("svg", 1000, 60), run("canvas", 1000, 58)]
    expect(verdict([])).toBeNull()
    expect(verdict([small[0]])).toBeNull()
    expect(verdict([...small, run("svg", 5000, 20)])).toMatch(/^Pri 1\s000 bodoch nie je .* rozdiel: SVG 60 FPS, canvas 58 FPS/)
    expect(verdict([...small, run("svg", 10000, 24), run("canvas", 10000, 60)])).toMatch(/plynulejší canvas: 60 FPS oproti 24 FPS/)
    expect(verdict([run("svg", 1000, 60), run("canvas", 1000, 30)])).toMatch(/plynulejšie SVG: 60 FPS oproti 30 FPS/)
  })
})
