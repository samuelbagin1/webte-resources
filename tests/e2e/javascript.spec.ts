import { expect, test, type Locator, type Page } from "@playwright/test"

import { expectNoAxeViolationsBothThemes, trackErrors } from "./helpers"

const KOPIE = "/javascript/kopie/"
const SCOPE = "/javascript/scope/"

const scenes = (page: Page) => page.locator('[data-scene="trace"]')

/** Na mobile počká na záložky scény (vzniknú až po hydratácii) a otvorí „Výsledok“. */
async function showResult(scene: Locator) {
  if (scene.page().viewportSize()!.width >= 768) return
  const tab = scene.getByRole("tab", { name: "Výsledok", exact: true })
  await tab.click()
  await expect(tab).toHaveAttribute("aria-selected", "true")
}

async function open(page: Page, url: string, index = 0) {
  await page.goto(url)
  const scene = scenes(page).nth(index)
  await showResult(scene)
  return scene
}

const changes = (scene: Locator) => scene.getByRole("region", { name: "Čo sa zmenilo" })

const overflow = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)

/** Prejde všetky kroky; po každom skontroluje panel zmien a šírku stránky. */
async function walk(page: Page, scene: Locator) {
  const count = await scene.getByRole("button", { name: /^Krok \d+:/ }).count()
  expect(count).toBeGreaterThanOrEqual(4)
  for (let i = 0; i < count; i++) {
    const skip = scene.getByRole("button", { name: "Preskočiť" })
    if (await skip.isVisible()) await skip.click()
    await expect(changes(scene).locator("li").first()).toBeVisible()
    expect(await overflow(page)).toBeLessThanOrEqual(0)
    if (i < count - 1) await scene.getByRole("button", { name: "Ďalší krok" }).click()
  }
}

test("všetkých sedem úryvkov sa dá prekrokovať", async ({ page }) => {
  const errors = trackErrors(page)
  await page.goto(KOPIE)
  const tabs = page.getByRole("tablist", { name: "Úryvok: Priradenie a kópie" }).getByRole("tab")
  await expect(tabs).toHaveCount(7)
  for (let i = 0; i < 7; i++) {
    await tabs.nth(i).click()
    await expect(tabs.nth(i)).toHaveAttribute("aria-selected", "true")
    const scene = scenes(page).first()
    await showResult(scene)
    await walk(page, scene)
  }
  await expectNoAxeViolationsBothThemes(page)
  expect(errors).toEqual([])
})

test("odkaz s hashom otvorí úryvok a zdieľaná karta má dve šípky", async ({ page }) => {
  const scene = await open(page, `${KOPIE}#krok-a-plytka-2`)
  await expect(page.getByRole("tab", { name: "Shallow copy", exact: true })).toHaveAttribute("aria-selected", "true")
  await expect(changes(scene).getByText("#3.adresa → #2 (zdieľaný, bez kópie)", { exact: true })).toBeVisible()
  const diagram = scene.getByRole("region", { name: "Model pamäte" })
  await expect(diagram.locator('[data-card="2"]')).toHaveAttribute("data-shared", "true")
  await expect(diagram.locator('path[data-arrow="#1.adresa"], path[data-arrow="#3.adresa"]')).toHaveCount(2)
  await expect(diagram.locator("path[data-arrow]")).toHaveCount(4)
})

test("šípky končia na karte aj po zmene šírky", async ({ page }) => {
  const scene = await open(page, `${KOPIE}#krok-a-hlboka-2`)
  const diagram = scene.getByRole("region", { name: "Model pamäte" })
  await expect(diagram.locator("path[data-arrow]")).toHaveCount(4)
  const gap = () =>
    diagram.evaluate((root) => {
      const path = root.querySelector<SVGPathElement>('path[data-arrow="kopia"]')!
      const end = path.getPointAtLength(path.getTotalLength()).matrixTransform(path.getScreenCTM()!)
      const card = root.querySelector('[data-card="3"]')!.getBoundingClientRect()
      return Math.abs(end.x - card.left)
    })
  await expect.poll(gap).toBeLessThan(3)
  const size = page.viewportSize()!
  await page.setViewportSize({ width: size.width + 90, height: size.height })
  await expect.poll(gap).toBeLessThan(3)
})

test("predpoveď zakryje výsledok a klávesy krokujú", async ({ page }) => {
  const scene = await open(page, `${KOPIE}#krok-a-objekty-4`)
  await expect(changes(scene)).toHaveCount(0)
  await scene.getByRole("radio", { name: "Peter", exact: true }).click()
  await scene.getByRole("button", { name: "Ukáž odpoveď" }).click()
  await expect(changes(scene).getByText('konzola: + "Peter" [Riadok 6]', { exact: true })).toBeVisible()
  await scene.getByRole("button", { name: /^Krok 4:/ }).focus()
  await page.keyboard.press("ArrowRight")
  await expect(page).toHaveURL(/#krok-a-objekty-5$/)
  await page.keyboard.press("r")
  await expect(page).toHaveURL(/#krok-a-objekty-1$/)
})

test("Kopírovať dá celý spustiteľný kód", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"])
  await page.goto(`${KOPIE}#krok-a-const-1`)
  const scene = scenes(page).first()
  await scene.getByRole("button", { name: /Kopírovať/ }).click()
  const text = await page.evaluate(() => navigator.clipboard.readText())
  expect(text).toContain("} catch (chyba) {")
  expect(text.trim().endsWith("console.log(student.meno);")).toBe(true)
})

test("scope scény sa dajú prekrokovať bez chýb", async ({ page }) => {
  const errors = trackErrors(page)
  await page.goto(SCOPE)
  await expect(scenes(page)).toHaveCount(5)
  for (let i = 0; i < 5; i++) {
    const scene = scenes(page).nth(i)
    await showResult(scene)
    await walk(page, scene)
  }
  await expectNoAxeViolationsBothThemes(page)
  expect(errors).toEqual([])
})

test("hľadanie mena ide zvnútra von", async ({ page }) => {
  const scene = await open(page, `${SCOPE}#krok-a-6`)
  const model = scene.getByRole("region", { name: "Model scope" })
  await expect(model.locator('[data-scope="2"] [data-visit="1"]').first()).toHaveText("1. nie je, ide von")
  await expect(model.locator('[data-scope="g"] > p [data-visit="3"]')).toHaveText("3. tu je")
})

test("typický krok sa zmestí do 1280 × 800", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop")
  await page.setViewportSize({ width: 1280, height: 800 })
  const cases = [
    [`${KOPIE}#krok-a-objekty-2`, 0, "Model pamäte"],
    [`${KOPIE}#krok-a-plytka-2`, 0, "Model pamäte"],
    [`${KOPIE}#krok-a-hlboka-2`, 0, "Model pamäte"],
    [`${KOPIE}#krok-a-spread-2`, 0, "Model pamäte"],
    [`${KOPIE}#krok-b-2`, 1, "Model pamäte"],
    [`${SCOPE}#krok-a-6`, 0, "Model scope"],
    [`${SCOPE}#krok-c-4`, 2, "Model scope"],
    [`${SCOPE}#krok-d-2`, 3, "Model scope"],
    [`${SCOPE}#krok-e-2`, 4, "Model scope"],
  ] as const
  for (const [url, index, visual] of cases) {
    const scene = await open(page, url, index)
    const panel = scene.getByRole("region", { name: "Výsledok", exact: true })
    await panel.evaluate((node) => {
      node.scrollTop = 0
      node.scrollIntoView({ block: "center" })
    })
    await expect(panel.getByRole("region", { name: visual }), url).toBeInViewport({ ratio: 0.99 })
    await expect(changes(panel), url).toBeInViewport({ ratio: 0.99 })
    await expect(changes(panel).locator("xpath=following-sibling::p[1]"), url).toBeInViewport({ ratio: 0.99 })
  }
})
