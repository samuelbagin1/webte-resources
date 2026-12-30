import { expect, test, type Locator } from "./test"

import { alignScene, showResult } from "./helpers"

const path = "/dom/od-html-k-pixelom/"
const ready = (scene: Locator) => expect(scene.locator('[data-sandbox-ready="true"]')).toBeAttached()

test("layout zobrazuje skutočne odmeraný box a navigácia vedie do susedných lekcií", async ({ page }) => {
  await page.goto(`${path}#krok-a-4`)
  const scene = page.locator('[data-scene="pipeline"]')
  await ready(scene)
  await showResult(scene)
  const element = scene.frameLocator("iframe").locator("#ukazka")
  const rect = await element.evaluate((el) => {
    const { width, height } = el.getBoundingClientRect()
    return { width, height }
  })
  expect(rect.width).toBe(156)
  const layout = scene.getByRole("region", { name: "Layout", exact: true })
  await expect(layout.getByText(`${rect.width} × ${rect.height} px`, { exact: true })).toBeVisible()
  await expect(layout.getByText("8 + 140 + 8 px", { exact: true })).toBeVisible()
  const stations = layout.locator("[data-station]")
  await expect(stations).toHaveCount(5)
  await expect(layout.locator('[data-station="paint"]')).toHaveAttribute("data-reached", "false")
  await expect(layout.locator('[data-station="layout"]')).toHaveAttribute("aria-current", "step")
  if (page.viewportSize()!.width === 375) {
    const boxes = await stations.evaluateAll((nodes) => nodes.map((node) => {
      const { top, bottom } = node.getBoundingClientRect()
      return { top, bottom }
    }))
    expect(boxes.every((box, i) => i === 0 || box.top >= boxes[i - 1].bottom)).toBe(true)
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375)
  }
  await expect(page.getByRole("link", { name: /^Predošlá lekcia:/ })).toHaveAttribute("href", /\/css\/grid\/$/)
  await expect(page.getByRole("link", { name: /^Ďalšia lekcia:/ })).toHaveAttribute("href", /\/dom\/co-je-dom\/$/)
})

test("kombinácie skrývania, reálny fokus a kliknutie pri opacity: 0", async ({ page }) => {
  await page.goto(path)
  const scene = page.locator('[data-scene="three-trees"]')
  await ready(scene)
  await showResult(scene)
  const frame = scene.frameLocator("iframe")
  const button = frame.locator("#ukazka")
  const initialHeight = await button.evaluate((element) => element.getBoundingClientRect().height)
  const toggle = (name: string) => scene.getByRole("checkbox", { name, exact: true })
  const visual = scene.getByRole("region", { name: "Tri stromy", exact: true })
  const log = scene.getByRole("region", { name: "Čo sa zmenilo", exact: true })

  await expect(log.getByText("Zatiaľ bez zmien. Vyskúšaj niektorý prepínač.", { exact: true })).toBeVisible()
  await expect(button).toHaveCSS("font-family", "system-ui, sans-serif")
  await toggle("opacity: 0").check()
  await ready(scene)
  await expect(visual.getByText("✓ V strome", { exact: true })).toHaveCount(3)
  await expect(visual.getByText("Box bez viditeľnej kresby", { exact: true })).toBeVisible()
  await button.focus()
  await expect(button).toBeFocused()
  await button.click()
  await expect(frame.locator("output")).toHaveText("1")

  await toggle("visibility: hidden").check()
  await ready(scene)
  await expect(log.getByText("Accessibility", { exact: true })).toBeVisible()
  expect(await button.evaluate((element) => element.getBoundingClientRect().height)).toBe(initialHeight)
  await expect(button).toHaveCSS("opacity", "0")

  await toggle("hidden").check()
  await ready(scene)
  await expect(log.getByText("Render", { exact: true })).toBeVisible()
  await expect(button).toHaveAttribute("hidden", "")
  await expect(button).toBeHidden()
  await expect(visual.getByText("Bez boxu", { exact: true })).toBeVisible()

  const codeTab = scene.getByRole("tab", { name: "Kód", exact: true })
  if (await codeTab.isVisible()) await codeTab.click()
  const code = scene.getByRole("region", { name: "Kód: Tri stromy", exact: true })
  await expect.poll(() => code.locator("[data-line]").evaluateAll((lines) =>
    lines.map((line) => line.lastElementChild?.textContent?.trim())
  )).toEqual(expect.arrayContaining(["opacity: 0;", "visibility: hidden;", "hidden"]))

  await showResult(scene)
  await toggle("visibility: hidden").uncheck()
  await ready(scene)
  await toggle("hidden").uncheck()
  await ready(scene)
  await toggle('aria-hidden="true"').check()
  await ready(scene)
  await expect(button).toBeDisabled()
  await expect(button).toHaveAttribute("aria-hidden", "true")
  await expect(visual.getByText("✓ V strome", { exact: true })).toHaveCount(2)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width)
})

test("hlavné výsledky sú pri 1280 × 800 dostupné bez posunu stĺpca", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop")
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.goto(`${path}#krok-a-5`)
  const cases = [
    ["pipeline", "Paint"],
    ["three-trees", "Tri stromy"],
  ]
  for (const [mode, visual] of cases) {
    const scene = page.locator(`[data-scene="${mode}"]`)
    await ready(scene)
    const panel = scene.getByRole("region", { name: "Výsledok", exact: true })
    await alignScene(panel)
    await expect(panel.locator("iframe")).toBeInViewport({ ratio: 0.99 })
    await expect(panel.getByRole("region", { name: visual, exact: true })).toBeInViewport({ ratio: 0.99 })
    await expect(scene.getByRole("region", { name: "Čo sa zmenilo", exact: true })).toBeInViewport({ ratio: 0.99 })
    await expect(scene.getByRole("region", { name: "Zmeny a vysvetlenie", exact: true }).locator("> p").last()).toBeInViewport({ ratio: 0.99 })
  }
})
