/** Regresie drobných chýb: poloha ovládania krokov, cookie v 4.6, šírka katalógu a omrviniek. */
import { expect, test, type Locator, type Page } from "./test"

const overflow = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)

/** Poloha tlačidla „Ďalší krok“ v okne. */
const buttonTop = (button: Locator) => button.evaluate((el) => Math.round(el.getBoundingClientRect().top))

for (const [path, id] of [
  ["/css/tabulka/", "a"],
  ["/javascript/kopie/", "a-objekty"],
] as const) {
  test(`ovládanie krokov sa na mobile nehýbe: ${path}`, async ({ page, isMobile }) => {
    test.skip(!isMobile, "lišta nad obsahom je iba na úzkom displeji")
    await page.goto(`${path}#krok-${id}-1`)
    const scene = page.locator(`[data-step-scene="${id}"]`)
    await expect(page.getByText(/krok 1\//).first()).toBeVisible()
    const tab = scene.getByRole("tab", { name: "Výsledok", exact: true })
    await tab.click()
    await expect(tab).toHaveAttribute("aria-selected", "true")
    const next = scene.getByRole("button", { name: "Ďalší krok" })
    const start = await buttonTop(next)
    const count = Number(await scene.getAttribute("data-step-count"))
    for (let step = 2; step <= count; step++) {
      await next.click()
      await expect(scene).toHaveAttribute("data-step", String(step))
      const log = scene.getByRole("region", { name: "Čo sa zmenilo" })
      if (await log.count()) await expect(log).not.toHaveAttribute("aria-busy", "true")
      expect(await buttonTop(next), `krok ${step}`).toBe(start)
    }
    await scene.getByRole("button", { name: /^Krok 1:/ }).click()
    await expect(scene).toHaveAttribute("data-step", "1")
    expect(await buttonTop(next)).toBe(start)
  })
}

test("cookie pri zápise neblikne ako odstránená", async ({ page }) => {
  await page.goto("/javascript/uloziska/#krok-a-cookie-6")
  const scene = page.locator('[data-step-scene="a-cookie"]')
  await expect(page.getByText(/krok 6\//).first()).toBeVisible()
  const tab = scene.getByRole("tab", { name: "Výsledok", exact: true })
  if (await tab.isVisible()) await tab.click()
  await page.evaluate(() => {
    const seen: string[] = []
    Object.assign(window, { removedRows: seen })
    new MutationObserver(() => {
      // Na kroku 6 je cookie odstránená správne, sleduje sa až krok 5.
      const step = document.querySelector<HTMLElement>('[data-step-scene="a-cookie"]')?.dataset.step
      if (step === "5" && document.querySelector('[data-key="webte-demo:navstevy"][data-mark="−"]')) seen.push("−")
    }).observe(document.body, { subtree: true, childList: true, attributes: true })
  })
  await scene.getByRole("button", { name: "Predchádzajúci krok" }).click()
  await expect(scene.locator('[data-key="webte-demo:navstevy"]')).toHaveAttribute("data-mark", "")
  expect(await page.evaluate(() => (window as unknown as { removedRows: string[] }).removedRows)).toEqual([])
})

test("katalóg nepretečie do strán", async ({ page }) => {
  await page.goto("/katalog/")
  await expect(page.locator("#dom-scene [data-sandbox-ready='true']").first()).toBeAttached()
  await expect.poll(() => overflow(page)).toBeLessThanOrEqual(0)
})

test("omrvinka „Pre AI asistentov“ je na jednom riadku", async ({ page }) => {
  await page.goto("/pre-ai-asistentov/")
  const crumb = page.locator('[data-slot="breadcrumb-page"]')
  await expect(crumb).toBeVisible()
  const lines = await crumb.evaluate((el) => Math.round(el.getBoundingClientRect().height / parseFloat(getComputedStyle(el).lineHeight)))
  expect(lines).toBe(1)
  expect(await overflow(page)).toBeLessThanOrEqual(0)
})
