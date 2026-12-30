// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest"

import { rowText } from "@/components/learn/change-log"
import { vykreslovanie } from "@/content/03-dom/01-od-html-k-pixelom.steps"
import { aria } from "@/tests/fixtures/scenarios/aria-tlacidlo"
import { ariaRows, pipelineRows, treeMembership, treeRows } from "@/lib/rendering/results"
import { replySchema, type Reply } from "@/lib/sandbox/protocol"
import { handleInspectRendering } from "@/lib/sandbox/runtime/handlers/inspect-rendering"
import { handleRender } from "@/lib/sandbox/runtime/handlers/render"
import { renderingSource, treeFiles, type AriaStage, type PipelineStage, type RenderingFiles } from "@/lib/scenario/rendering"

function inspect() {
  const replies: Reply[] = []
  handleInspectRendering({ type: "inspect-rendering", id: "i", selector: "#ukazka" }, (reply) => {
    replies.push(replySchema.parse(reply))
  })
  const reply = replies[0]
  if (reply?.type !== "result" || !reply.rendering) throw new Error("Chýba snímka")
  return reply.rendering
}

function render(files: RenderingFiles) {
  handleRender({ type: "render", id: "r", ...files, css: files.css ?? "", tailwind: false }, () => {})
  const target = document.querySelector<HTMLElement>("#ukazka")!
  // JSDOM nemá layout. E2E porovná rozmer aj fokus so skutočným Chromiom.
  const rect = DOMRect.fromRect(files === vykreslovanie.steps[0].files ? { x: 8, y: 8, width: 156, height: 34 } : {})
  vi.spyOn(target, "getBoundingClientRect").mockReturnValue(rect)
  vi.spyOn(target, "getClientRects").mockReturnValue([rect] as unknown as DOMRectList)
  return inspect()
}

afterEach(() => {
  vi.restoreAllMocks()
  document.body.replaceChildren()
})

describe("3.1 · vykresľovanie a ARIA", () => {
  it("odčíta DOM vrátane skrytého textu a CSSOM, model boxov vynechá podstrom", () => {
    const s = render(vykreslovanie.steps[0].files)
    expect(s.nodes.map(({ label, box }) => [label, box])).toEqual([
      ["<div#ukazka>", true], ['"Oznam"', true], ["<span>", false], ['"Koncept"', false],
    ])
    expect(s.nodes.find(({ label }) => label === "<span>")?.display).toBe("none")
    expect(s.rules).toHaveLength(2)
    expect(s.background).toBe("rgb(224, 242, 254)")
    expect(s.rect).toEqual({ x: 8, y: 8, w: 156, h: 34 })
    expect(s.content.w).toBe(140)
    expect(s.padding).toEqual({ top: 8, right: 8, bottom: 8, left: 8 })
  })

  it.each([vykreslovanie, aria])("zdroj a riadky panelu · $mode", (scenario) => {
    const steps = scenario.steps.map(({ id, files, focus }) => {
      const snapshot = render(files)
      const code = renderingSource(files)
      const rows = scenario.mode === "pipeline"
        ? pipelineRows(id as PipelineStage, snapshot)
        : ariaRows(id as AriaStage, snapshot)
      expect(rows.length).toBeGreaterThan(0)
      expect(code.split("\n").every((line) => line.length <= 46)).toBe(true)
      return { id, code, highlighted: focus.map((i) => code.split("\n")[i]), rows: rows.map(rowText) }
    })
    expect(steps).toMatchSnapshot()
  })

  it.each(aria.steps)("onclick prepne menu v oboch smeroch a zachová prítomnosť aria-expanded · $id", ({ files }) => {
    const before = render(files)
    const button = document.querySelector<HTMLElement>("#ukazka")!
    const menu = document.querySelector<HTMLElement>("#menu")!
    expect(menu.hidden).toBe(true)
    button.click()
    expect(menu.hidden).toBe(false)
    expect(inspect().expanded).toBe(before.expanded === null ? null : "true")
    button.click()
    expect(menu.hidden).toBe(true)
    expect(inspect().expanded).toBe(before.expanded)
  })

  it("prepínače sa skladajú a riadky porovnávajú členstvo", () => {
    const states = [
      {}, { display: true }, { visibility: true }, { opacity: true },
      { hidden: true }, { aria: true }, { visibility: true, opacity: true }, { display: true, aria: true },
    ] as const
    const base = render(treeFiles({}))
    expect(states.map((flags) => {
      const files = treeFiles(flags)
      const s = render(files)
      expect(renderingSource(files).split("\n").every((line) => line.length <= 38)).toBe(true)
      return {
        flags, code: renderingSource(files), trees: treeMembership(s),
        tabStop: s.tabStop, rows: treeRows(s, Object.keys(flags).length ? base : undefined).map(rowText),
      }
    })).toMatchSnapshot()
  })
})
