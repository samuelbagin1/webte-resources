import { expect, test, type Locator, type Page } from "./test"

import { trackErrors } from "./helpers"

const top = (scene: Locator) => scene.evaluate((el) => Math.round(el.getBoundingClientRect().top))
const scrollY = (page: Page) => page.evaluate(() => Math.round(window.scrollY))
const scene = (page: Page, id: string) => page.locator(`[data-step-scene="${id}"]`)

/** Scéna je pod horným okrajom okna a má fokus. */
async function expectRevealed(target: Locator) {
  // Horná lišta je pevná: scéna sa zastaví pod ňou, najviac 16 px nižšie.
  const header = (await target.page().locator('[data-slot="app-header"]').boundingBox())!.height
  await expect.poll(() => top(target)).toBeGreaterThanOrEqual(header)
  await expect.poll(() => top(target)).toBeLessThanOrEqual(header + 16)
  await expect(target).toBeFocused()
}

test("odkaz s hashom kroku posunie na scénu, hashchange tiež", async ({ page }) => {
  const errors = trackErrors(page)
  await page.goto("/css/box-model/#krok-b-2")
  await expect(page.getByText(/krok 2\//).first()).toBeVisible()
  await expectRevealed(scene(page, "b"))

  await page.evaluate(() => (window.location.hash = "#krok-a-3"))
  await expect(page.getByText(/krok 3\//).first()).toBeVisible()
  await expectRevealed(scene(page, "a"))
  expect(errors).toEqual([])
})

test("scéna v záložke sa nájde po pripojení", async ({ page }) => {
  await page.goto("/javascript/kopie/#krok-a-plytka-2")
  await expect(page.getByText(/krok 2\//).first()).toBeVisible()
  await expectRevealed(scene(page, "a-plytka"))
})

test("zmena kroku na stránke neposúva", async ({ page }) => {
  await page.goto("/css/tabulka/")
  const target = scene(page, "a")
  const next = target.getByRole("button", { name: "Ďalší krok" })
  // Klik spred hydratácie nič neurobí, preto sa opakuje.
  await expect(async () => {
    await next.click()
    await expect(page).toHaveURL(/#krok-a-/, { timeout: 500 })
  }).toPass()
  await page.evaluate(() => window.scrollBy(0, 60))
  const before = await scrollY(page)
  const step = Number((await target.getAttribute("data-step"))!)
  await next.focus()
  await page.keyboard.press("ArrowRight")
  await expect(target).toHaveAttribute("data-step", String(step + 1))
  await expect(page).toHaveURL(new RegExp(`#krok-a-${step + 1}$`))
  expect(await scrollY(page)).toBe(before)
})

test("po vstupe používateľa sa stránka na scénu nevracia", async ({ page }) => {
  await page.goto("/css/tabulka/#krok-a-2")
  await expectRevealed(scene(page, "a"))
  await page.keyboard.press("Shift")
  await page.evaluate(() => window.scrollTo(0, 0))
  // Zmena výšky stránky by pred vstupom obnovila polohu scény.
  await page.evaluate(() => document.body.append(Object.assign(document.createElement("div"), { style: "height:400px" })))
  await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))))
  expect(await scrollY(page)).toBe(0)
})
