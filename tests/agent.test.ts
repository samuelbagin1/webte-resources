import { describe, expect, it, vi } from "vitest"

import { lessonTools, registerLessonTools, type AgentHost, type AgentScene } from "@/lib/agent"
import { allowLessonStep } from "@/lib/agent-steps"

const scene: AgentScene = {
  scene: "a",
  title: "Vrstvy boxu",
  step: 1,
  steps: 3,
  stepTitle: "Šírka",
  language: "css",
  code: "",
  explanation: null,
  changes: null,
}

function host(over: Partial<AgentHost> = {}): AgentHost {
  return {
    lessons: () => [{ path: "css/box-model", title: "Box model", chapter: "CSS" }],
    openLesson: vi.fn(async () => {}),
    currentPath: () => "css/box-model",
    scenes: () => [scene],
    setLanguage: () => true,
    ...over,
  }
}

const call = (name: string, input: unknown, h = host()) =>
  lessonTools(h).find((t) => t.name === name)!.execute(input)

describe("zoznam povolených akcií bridge", () => {
  it.each(["next", "prev", "goTo"])("povolí %s na prehrávači krokov", (action) => {
    expect(allowLessonStep({ component: "step-player", action })).toBe(true)
  })

  it.each([
    ["step-player", "play"],
    ["step-player", "reset"],
    ["step-player", "press"],
    ["input", "setValue"],
    ["button", "press"],
    ["tabs", "setValue"],
    ["checkbox", "setChecked"],
  ])("odmietne %s %s", (component, action) => {
    expect(allowLessonStep({ component, action })).toBe(false)
  })

  it("odmietne krok, ktorý čaká na človeka", () => {
    expect(allowLessonStep({ component: "step-player", action: "next", confirm: "x" })).toBe(false)
  })
})

describe("nástroje WebMCP", () => {
  it("sú presne tieto a žiadny nie je všeobecný", () => {
    expect(lessonTools(host()).map((t) => t.name)).toEqual([
      "list_lessons",
      "open_lesson",
      "read_step",
      "set_code_language",
      "next_step",
      "previous_step",
      "go_to_step",
    ])
  })

  it.each(["SKILL", "docs", "page"])("sú opísané: %s", async (where) => {
    const { readFileSync } = await import("node:fs")
    const file = {
      SKILL: "skills/webte-tutor/SKILL.md",
      docs: "docs/ai.md",
      page: "components/shell/ai/webmcp-sections.tsx",
    }[where]!
    const text = readFileSync(file, "utf8")
    for (const { name } of lessonTools(host())) expect(text, name).toContain(name)
  })

  it("otvorí iba lekciu zo zoznamu", async () => {
    const openLesson = vi.fn(async () => {})
    const h = host({ openLesson })
    expect(await call("open_lesson", { path: "https://evil.example" }, h)).toHaveProperty("error")
    expect(await call("open_lesson", { path: "../katalog" }, h)).toHaveProperty("error")
    expect(openLesson).not.toHaveBeenCalled()
    await call("open_lesson", { path: "/css/box-model/" }, h)
    expect(openLesson).toHaveBeenCalledWith("css/box-model")
  })

  it.each([
    ["read_step", { selector: "body" }],
    ["read_step", "text"],
    ["open_lesson", {}],
    ["set_code_language", { language: "html" }],
    ["go_to_step", { step: 4 }],
    ["go_to_step", { step: "2" }],
    ["go_to_step", { step: 1, scene: "z" }],
  ])("%s odmietne %o", async (name, input) => {
    expect(await call(name, input)).toHaveProperty("error")
  })

  it("registruje s signálom, ktorý odregistrovanie zruší, a znesie odmietnutie", () => {
    const signals: AbortSignal[] = []
    const stop = registerLessonTools(
      {
        registerTool: (_tool, { signal }) => {
          signals.push(signal)
          return Promise.reject(new Error("NotAllowedError"))
        },
      },
      host()
    )
    expect(signals).toHaveLength(7)
    stop()
    expect(signals.every((s) => s.aborted)).toBe(true)
  })
})
