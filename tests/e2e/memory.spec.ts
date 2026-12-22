import { expect, test, type Locator, type Page } from "@playwright/test"

import { expectNoAxeViolationsBothThemes, trackErrors } from "./helpers"

const URL = "/dom/memory-leaks/"

const scene = (page: Page) => page.locator('[data-scene="trace"]')
const changes = (scope: Locator | Page) => scope.getByRole("region", { name: "Čo sa zmenilo" })
const frames = (page: Page) => page.locator("iframe[data-leak-frame]")
const overflow = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
const tabs = (page: Page) => page.getByRole("tablist", { name: "Druh úniku" })
/** Panel vybranej záložky; predošlý počas prepnutia na chvíľu ostáva v DOM. */
const demo = (page: Page, tab = "Poslucháč") => page.getByRole("tabpanel", { name: tab, exact: true })
const runButton = (scope: Locator) => scope.getByRole("button", { name: "Spusti 10×", exact: true })
const meter = (scope: Locator) => scope.getByRole("meter", { name: "Zadržané objekty" })

/** Vyberie záložku a počká, kým ostane jediný panel úniku. */
async function select(page: Page, name: string) {
  const tab = tabs(page).getByRole("tab", { name, exact: true })
  await tab.click()
  await expect(tab).toHaveAttribute("aria-selected", "true")
  await expect(demo(page, name)).toBeVisible()
  await expect(page.getByRole("button", { name: "Spusti 10×", exact: true })).toHaveCount(1)
  return demo(page, name)
}

async function showResult(root: Locator) {
  if (root.page().viewportSize()!.width >= 768) return
  const tab = root.getByRole("tab", { name: "Výsledok", exact: true })
  await tab.click()
  await expect(tab).toHaveAttribute("aria-selected", "true")
}

async function open(page: Page, hash = "") {
  await page.goto(`${URL}${hash}`)
  await showResult(scene(page))
  return scene(page)
}

test("dosiahnuteľnosť sa dá prekrokovať, mark a sweep menia graf", async ({ page }) => {
  const errors = trackErrors(page)
  const root = await open(page)
  const graph = root.getByRole("region", { name: "Graf dosiahnuteľnosti" })
  for (let i = 0; i < 7; i++) {
    const skip = root.getByRole("button", { name: "Preskočiť" })
    if (await skip.isVisible()) await skip.click()
    await expect(changes(root).locator("li").first()).toBeVisible()
    expect(await overflow(page)).toBeLessThanOrEqual(0)
    if (i === 3) await expect(graph.locator('[data-card="3"]')).toHaveAttribute("data-status", "unreachable")
    if (i === 5) await expect(graph.locator('[data-card="4"]')).toHaveAttribute("data-status", "unmarked")
    if (i < 6) await root.getByRole("button", { name: "Ďalší krok" }).click()
  }
  await expect(graph.locator("[data-card]")).toHaveCount(3)
  await expect(changes(root).getByText("objekty v pamäti: 5 → 2", { exact: true })).toBeVisible()
  expect(errors).toEqual([])
})

test("cyklus má dve šípky, ktoré nekončia mimo kariet", async ({ page }) => {
  const root = await open(page, "#krok-a-3")
  const graph = root.getByRole("region", { name: "Graf dosiahnuteľnosti" })
  await expect(graph.locator('path[data-arrow="A.druhy"], path[data-arrow="B.druhy"]')).toHaveCount(2)
  const gaps = () =>
    graph.evaluate((node) =>
      [["A.druhy", "5"], ["B.druhy", "4"], ["a", "4"], ["b", "5"]].map(([key, id]) => {
        const path = node.querySelector<SVGPathElement>(`path[data-arrow="${key}"]`)!
        const end = path.getPointAtLength(path.getTotalLength()).matrixTransform(path.getScreenCTM()!)
        const box = node.querySelector(`[data-card="${id}"]`)!.getBoundingClientRect()
        const dx = Math.max(box.left - end.x, 0, end.x - box.right)
        const dy = Math.max(box.top - end.y, 0, end.y - box.bottom)
        return Math.hypot(dx, dy)
      })
    )
  await expect.poll(async () => Math.max(...(await gaps()))).toBeLessThan(3)
})

const CASES = [
  { tab: "Poslucháč", unik: "10", cesta: "zoznam poslucháčov" },
  { tab: "Interval", unik: "10", cesta: "aktívny interval" },
  { tab: "Odpojené prvky", unik: "10", cesta: "prvok poľa" },
  { tab: "Globálna premenná", unik: "1", cesta: "vlastnosť data" },
]

test("úniky a opravy bežia v izolovanom okne a po prepnutí zaniknú", async ({ page }) => {
  const errors = trackErrors(page)
  await page.goto(URL)
  for (let round = 0; round < 2; round++) {
    for (const item of CASES) {
      const panel = await select(page, item.tab)
      await expect(frames(page)).toHaveCount(0)
      await runButton(panel).click()
      await expect(meter(panel)).toHaveAttribute("aria-valuenow", item.unik)
      await expect(panel.getByText(item.cesta, { exact: true })).toBeVisible()
      await expect(frames(page)).toHaveCount(1)
      expect(await overflow(page)).toBeLessThanOrEqual(0)
      await panel.getByRole("button", { name: "Oprava", exact: true }).click()
      await expect(frames(page)).toHaveCount(0)
      await runButton(panel).click()
      await expect(meter(panel)).toHaveAttribute("aria-valuenow", "0")
      await expect(changes(panel).locator("li").first()).toBeVisible()
    }
  }
  expect(await page.evaluate(() => "data" in window)).toBe(false)
  expect(errors).toEqual([])
})

test("opakované klikanie má hornú hranicu a odchod okno odstráni", async ({ page }) => {
  const errors = trackErrors(page)
  await page.goto(URL)
  for (let i = 0; i < 10; i++) await runButton(demo(page)).click()
  await expect(runButton(demo(page))).toBeDisabled()
  await expect(meter(demo(page))).toHaveAttribute("aria-valuenow", "100")
  await expect(changes(demo(page)).getByText("jedna udalosť resize spustí obslúh: 90 → 100", { exact: true })).toBeVisible()
  // Prechod na inú lekciu bez načítania dokumentu.
  await page.locator('a[href$="/dom/udalosti/"]').filter({ visible: true }).first().click()
  await expect(page).toHaveURL(/\/dom\/udalosti\/$/)
  await expect(frames(page)).toHaveCount(0)
  expect(errors).toEqual([])
})

test("skopírovaný kód beží a prísny režim odmietne globálnu premennú", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"])
  await page.goto(URL)
  for (const item of CASES) {
    const panel = await select(page, item.tab)
    for (const variant of ["Únik", "Oprava"]) {
      await panel.getByRole("button", { name: variant, exact: true }).click()
      await panel.getByRole("button", { name: "Kopírovať kód" }).click()
      const text = await page.evaluate(() => navigator.clipboard.readText())
      const outcome = await page.evaluate((code) => {
        const frame = document.body.appendChild(document.createElement("iframe"))
        const target = frame.contentWindow as Window & typeof globalThis
        const run = (source: string) => {
          try {
            new target.Function(source)()
            return "ok"
          } catch (error) {
            return (error as Error).name
          }
        }
        const result = { plain: run(code), strict: run(`"use strict";\ndelete window.data;\n${code}`) }
        frame.remove()
        return result
      }, text)
      expect(outcome.plain, `${item.tab} ${variant}`).toBe("ok")
      const throws = item.tab === "Globálna premenná" && variant === "Únik"
      expect(outcome.strict, `${item.tab} ${variant}`).toBe(throws ? "ReferenceError" : "ok")
    }
  }
})

test("axe v oboch režimoch s bežiacimi ukážkami", async ({ page }) => {
  const errors = trackErrors(page)
  const root = await open(page, "#krok-a-6")
  await root.getByRole("button", { name: "Preskočiť" }).click()
  await runButton(demo(page)).click()
  await expectNoAxeViolationsBothThemes(page)
  expect(errors).toEqual([])
})

test("typický krok a úniky sa zmestia do 1280 × 800", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop")
  await page.setViewportSize({ width: 1280, height: 800 })
  for (const step of [1, 3, 4, 5, 7]) {
    const root = await open(page, `#krok-a-${step}`)
    const panel = root.getByRole("region", { name: "Výsledok", exact: true })
    await panel.evaluate((node) => {
      node.scrollTop = 0
      node.scrollIntoView({ block: "center" })
    })
    await expect(panel.getByRole("region", { name: "Graf dosiahnuteľnosti" }), `krok ${step}`).toBeInViewport({ ratio: 0.99 })
    await expect(changes(panel), `krok ${step}`).toBeInViewport({ ratio: 0.99 })
    await expect(changes(panel).locator("xpath=following-sibling::p[1]"), `krok ${step}`).toBeInViewport({ ratio: 0.99 })
  }
  await page.goto(URL)
  for (const item of CASES) {
    const panel = await select(page, item.tab)
    await runButton(panel).click()
    await tabs(page).evaluate((node) => node.scrollIntoView({ block: "start" }))
    await page.evaluate(() => window.scrollBy(0, -64))
    await expect(meter(panel), item.tab).toBeInViewport({ ratio: 0.99 })
    await expect(panel.getByRole("region", { name: "Čo drží objekt" }), item.tab).toBeInViewport({ ratio: 0.99 })
    await expect(changes(panel), item.tab).toBeInViewport({ ratio: 0.99 })
    await expect(changes(panel).locator("xpath=following-sibling::p[1]"), item.tab).toBeInViewport({ ratio: 0.99 })
  }
})
