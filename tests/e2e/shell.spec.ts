/** Rám stránky: pevná horná lišta a spoločná os ikon zbaleného panela. */
import { expect, test } from "./test"

const header = '[data-slot="app-header"]'

test("horná lišta ostáva hore a odkaz na krok neskončí pod ňou", async ({ page }) => {
  await page.goto("/html/kostra/#krok-b-2")
  await expect(page.getByText(/krok 2\//).first()).toBeVisible()
  const bar = page.locator(header)
  const scene = page.locator('[data-step-scene="b"]')
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0)
  const box = (await bar.boundingBox())!
  expect(box.y).toBe(0)
  await expect.poll(async () => (await scene.boundingBox())!.y).toBeGreaterThanOrEqual(box.height)
  await page.evaluate(() => window.scrollBy(0, 600))
  expect((await bar.boundingBox())!.y).toBe(0)
})

test("kotva glosára neskončí pod lištou", async ({ page }) => {
  await page.goto("/glosar/#pojem-rem")
  const height = (await page.locator(header).boundingBox())!.height
  await expect.poll(async () => (await page.locator("#pojem-rem").boundingBox())!.y).toBeGreaterThanOrEqual(height)
})

test("ikony zbaleného panela majú spoločnú os", async ({ page, isMobile }) => {
  test.skip(isMobile, "na mobile sa panel nezbaľuje na ikony")
  await page.goto("/css/tabulka/")
  const icons = page.locator('[data-slot="sidebar-container"] a svg:visible')
  // Logo, šesť kapitol, glosár a stránka pre AI asistentov.
  await expect(icons).toHaveCount(9)
  const centres = () =>
    icons.evaluateAll((nodes) => nodes.map((node) => node.getBoundingClientRect()).map((r) => r.x + r.width / 2))
  const collapsed = await centres()
  expect(Math.max(...collapsed) - Math.min(...collapsed)).toBeLessThanOrEqual(1)
  // Po rozbalení ostanú ikony na tom istom mieste vodorovne.
  await page.getByRole("button", { name: "Prepnúť bočný panel" }).click()
  await expect.poll(async () => Math.max(...(await centres()).map((x, i) => Math.abs(x - collapsed[i])))).toBeLessThanOrEqual(1)
})
