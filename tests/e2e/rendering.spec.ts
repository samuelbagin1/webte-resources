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

test("skrytie rozhodne o posune, kliku aj fokuse skutočného tlačidla", async ({ page }) => {
  await page.goto(path)
  const card = page.locator('[data-demo-card="Skry tlačidlo"]')
  const live = card.getByRole("group", { name: "Živá ukážka tlačidiel" })
  const note = (name: string) => card.locator(`[data-note="${name}"]`)
  await live.scrollIntoViewIfNeeded()
  await expect(card.getByRole("button", { name: "bez skrytia" })).toHaveAttribute("aria-pressed", "true")
  const cancelX = () => live.locator("button").nth(1).evaluate((el) => el.getBoundingClientRect().x - el.parentElement!.getBoundingClientRect().x)
  const start = await cancelX()
  const table = card.getByRole("region", { name: "Spôsoby skrytia" })
  expect(await table.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1)

  const cases = [
    ["display: none", false, /Zrušiť, stojí na mieste Uložiť/, "Fokus dostalo Zrušiť.", "Zrušiť, tlačidlo"],
    ["hidden", false, /Zrušiť, stojí na mieste Uložiť/, "Fokus dostalo Zrušiť.", "Zrušiť, tlačidlo"],
    ["visibility: hidden", true, /dostala stránka/, "Fokus dostalo Zrušiť.", "Zrušiť, tlačidlo"],
    ["opacity: 0", true, /Uložiť, hoci ho nevidno. Spolu: 1/, "Fokus dostalo Uložiť, hoci ho nevidno.", "★ Uložiť, tlačidlo · Zrušiť, tlačidlo"],
    ['aria-hidden="true"', true, /Klik dostalo Uložiť. Spolu: 1/, "Fokus dostalo Uložiť.", "Uložiť, tlačidlo · Zrušiť, tlačidlo"],
  ] as const
  for (const [way, stays, click, focus, reader] of cases) {
    await card.getByRole("button", { name: way, exact: true }).click()
    expect(await cancelX() === start, way).toBe(stays)
    // Vždy to isté miesto: stred pôvodného tlačidla Uložiť (odsadenie 24 px, rozmer 112 × 40).
    await live.click({ position: { x: 24 + 40, y: 24 + 20 } })
    await expect(note("click")).toHaveText(click)
    await card.getByRole("button", { name: "Skús Tab" }).click()
    await expect(note("tab")).toHaveText(focus)
    await expect(note("reader")).toHaveText(reader)
    await expect(card.locator("[data-marked]").first()).toBeAttached()
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width)
})

test("hlavné výsledky sú pri 1280 × 800 dostupné bez posunu stĺpca", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop")
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.goto(`${path}#krok-a-5`)
  const cases = [
    ["pipeline", "Paint"],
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
