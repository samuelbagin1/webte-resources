import { expect, test, type Page } from "./test"

import { loadCourse } from "../../lib/ai/course"
import { lessonTargets } from "./content"
import { copyFrom, expectNoAxeViolationsBothThemes, trackErrors } from "./helpers"

const PAGE = "/pre-ai-asistentov/"

test.describe("stránka Pre AI asistentov", () => {
  test("je bez chýb, bez porušení axe a bez vodorovného posunu", async ({ page }) => {
    const errors = trackErrors(page)
    expect((await page.goto(PAGE))?.status()).toBe(200)
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Pre AI asistentov")
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    expect(overflow).toBeLessThanOrEqual(0)
    await expectNoAxeViolationsBothThemes(page)
    expect(errors).toEqual([])
  })

  test("skopíruje príkaz", async ({ page }) => {
    await page.goto(PAGE)
    expect(await copyFrom(page.getByRole("button", { name: "Kopírovať kód" })))
      .toBe("npx skills add samuelbagin1/webte-resources --skill webte-tutor")
  })

  test("odkazy na llms súbory vedú na obsah", async ({ page, request }) => {
    await page.goto(PAGE)
    for (const name of ["llms.txt", "llms-full.txt"]) {
      const href = await page.getByRole("link", { name, exact: true }).first().getAttribute("href")
      const response = await request.get(href!)
      expect(response.status()).toBe(200)
      expect(await response.text()).toContain("# WEBTE Interaktívne")
    }
  })

  test("llms.txt je ohlásený v hlavičke stránky", async ({ page, request }) => {
    await page.goto("/css/box-model/")
    const href = await page.locator('head link[rel="alternate"][type="text/plain"]').getAttribute("href")
    expect(await (await request.get(href!)).text()).toContain("# WEBTE Interaktívne")
  })

  test("je dostupná z bočného panela", async ({ page }) => {
    await page.goto("/")
    await page.waitForLoadState("networkidle")
    const link = page.getByRole("link", { name: "Pre AI asistentov" })
    if (!(await link.isVisible())) await page.getByRole("button", { name: "Prepnúť bočný panel" }).click()
    await link.click()
    await expect(page).toHaveURL(new RegExp(`${PAGE}$`))
  })
})

type Tool = { execute: (input: unknown) => Promise<unknown> }
type Scene = {
  scene: string
  step: number
  steps: number
  stepTitle: string
  language: string
  code: string
  changes: string[] | null
  explanation: string | null
}
type State = { path: string; scenes: Scene[]; error?: string }

/** Nahradí `document.modelContext`, ktoré testovací prehliadač nemá. */
async function fakeWebMcp(page: Page) {
  await page.addInitScript(() => {
    const tools: Record<string, unknown> = {}
    Object.assign(window, { webmcp: tools })
    Object.defineProperty(document, "modelContext", {
      value: { registerTool: async (tool: { name: string }) => void (tools[tool.name] = tool) },
    })
  })
}

const names = (page: Page) =>
  page.evaluate(() => Object.keys((window as unknown as { webmcp: object }).webmcp).sort())

async function tool<T = State>(page: Page, name: string, input: unknown = {}): Promise<T> {
  return page.evaluate(
    ([n, i]) => (window as unknown as { webmcp: Record<string, Tool> }).webmcp[n as string].execute(i),
    [name, input]
  ) as Promise<T>
}

async function open(page: Page, path: string) {
  await fakeWebMcp(page)
  await page.goto(path)
  await expect.poll(() => names(page)).toHaveLength(7)
}

test.describe("nástroje WebMCP", () => {
  test("zaregistrujú sa iba úzke nástroje", async ({ page }) => {
    const errors = trackErrors(page)
    await open(page, "/")
    expect(await names(page)).toEqual(
      ["go_to_step", "list_lessons", "next_step", "open_lesson", "previous_step", "read_step", "set_code_language"]
    )
    const list = await tool<{ lessons: { path: string }[] }>(page, "list_lessons")
    expect(list.lessons).toHaveLength((await lessonTargets()).length)
    await expectNoAxeViolationsBothThemes(page)
    expect(errors).toEqual([])
  })

  test("otvoria lekciu, krokujú a prepnú jazyk", async ({ page }) => {
    const errors = trackErrors(page)
    await open(page, "/")
    const opened = await tool(page, "open_lesson", { path: "css/box-model" })
    expect(opened.path).toBe("css/box-model")
    expect(opened.scenes.map((s) => s.scene)).toEqual(["a", "b"])
    await expect(page).toHaveURL(/\/css\/box-model\/$/)

    const next = await tool<Scene>(page, "next_step")
    expect(next).toMatchObject({ scene: "a", step: 2, stepTitle: "Padding", language: "css" })
    expect(next.code).toContain("padding")
    expect(next.code).not.toContain("border-box")
    await expect(page.getByText(/krok 2\/7 ·/).first()).toBeVisible()

    expect(await tool<Scene>(page, "go_to_step", { step: 7 })).toMatchObject({ step: 7 })
    // Krok 6 čaká na predpoveď, preto neposiela zmeny ani vysvetlenie.
    expect(await tool<Scene>(page, "previous_step")).toMatchObject({ step: 6, changes: null, explanation: null })
    expect(await tool<Scene>(page, "previous_step")).toMatchObject({ step: 5 })
    await expect(page).toHaveURL(/#krok-a-5$/)
    await expect.poll(async () => (await tool(page, "read_step")).scenes[0].changes?.length).toBeGreaterThan(0)

    await tool(page, "set_code_language", { language: "tailwind" })
    await expect.poll(async () => (await tool(page, "read_step")).scenes[0].language).toBe("tailwind")
    expect(errors).toEqual([])
  })

  test("krokujú scénu v záložke a ďalšiu scénu stránky", async ({ page }) => {
    await open(page, "/css/selektory/")
    await expect.poll(async () => (await tool(page, "read_step")).scenes.length).toBe(1)
    // Viac ako desať krokov: id cieľa sa zisťuje cez `query`.
    expect(await tool<Scene>(page, "go_to_step", { step: 12 })).toMatchObject({ step: 12, stepTitle: "Negácia" })
    await tool(page, "open_lesson", { path: "javascript/kopie" })
    const state = await tool(page, "read_step")
    expect(state.scenes.map((s) => s.scene)).toEqual(["a-objekty", "b"])
    expect(await tool<Scene>(page, "next_step", { scene: "b" })).toMatchObject({ scene: "b", step: 2 })
  })

  test("nezverejnia zmeny kroku, ktorý čaká na predpoveď, ani odmietnuté vstupy", async ({ page }) => {
    await open(page, "/javascript/kopie/")
    await expect.poll(async () => (await tool(page, "read_step")).scenes.length).toBeGreaterThan(0)
    const bad = await tool<{ error: string }>(page, "go_to_step", { step: 99 })
    expect(bad.error).toContain("od 1 do")
    let gated: Scene | undefined
    const { steps } = (await tool(page, "read_step")).scenes[0]
    for (let step = 2; step <= steps && !gated; step++) {
      const scene = await tool<Scene>(page, "go_to_step", { step })
      if (await page.locator("[data-predict-open]").count()) gated = scene
    }
    expect(gated).toBeDefined()
    expect(gated).toMatchObject({ changes: null, explanation: null })
  })

  test("bez WebMCP sa nástroje nenačítajú", async ({ page }) => {
    const scripts: string[] = []
    page.on("response", (r) => {
      if (r.url().endsWith(".js")) scripts.push(r.url())
    })
    await page.goto("/css/box-model/")
    await page.waitForLoadState("networkidle")
    for (const url of scripts) expect(await (await page.request.get(url)).text()).not.toContain("list_lessons")
  })
})

test.describe("odkazy na kroky zo skillu", () => {
  test.skip(({ isMobile }) => !!isMobile, "hash sa číta rovnako na všetkých šírkach")

  test("posledný krok každej scény sa otvorí z hashu", async ({ page }) => {
    test.setTimeout(240_000)
    const course = await loadCourse(`${process.cwd()}/content`, (path) => import(path))
    for (const lesson of course.chapters.flatMap((c) => c.lessons)) {
      for (const scene of lesson.scenes) {
        const step = scene.steps.at(-1)!
        await page.goto(`${lesson.path}${step.hash}`)
        await expect(
          page.locator(`[data-step-scene="${scene.id}"]`),
          `${lesson.path}${step.hash}`
        ).toHaveAttribute("data-step", String(step.n))
      }
    }
  })
})
