/** Prepínač „Testovanie“: skryje kvízy „Over sa“ vo všetkých lekciách. */
import { expect, test, type Page } from "./test"

import { expectNoAxeViolationsBothThemes, trackErrors, waitSandboxReady } from "./helpers"

const quiz = (page: Page) => page.locator('[data-slot="quiz"]')
const toggle = (page: Page) => page.getByRole("switch", { name: "Testovanie" })

/** Zapíše posun rozloženia a `display` kvízu v okamihu, keď ho prehliadač vytvoril. */
async function track(page: Page) {
  await page.addInitScript(() => {
    const store = window as unknown as { shift: number; firstQuiz?: string }
    store.shift = 0
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries() as (PerformanceEntry & { value: number; hadRecentInput: boolean })[]) {
        if (!entry.hadRecentInput) store.shift += entry.value
      }
    }).observe({ type: "layout-shift", buffered: true })
    new MutationObserver(() => {
      const found = document.querySelector('[data-slot="quiz"]')
      if (found && !store.firstQuiz) store.firstQuiz = getComputedStyle(found).display
    }).observe(document, { childList: true, subtree: true })
  })
  return () =>
    page.evaluate(() => {
      const { shift, firstQuiz } = window as unknown as { shift: number; firstQuiz?: string }
      return { shift, firstQuiz }
    })
}

test("vypnutie skryje kvíz, pamätá sa a zapnutie ho vráti s odpoveďami", async ({ page }) => {
  const errors = trackErrors(page)
  await page.goto("/css/box-model/")
  const radio = quiz(page).getByRole("radio").first()
  await radio.click()
  await expect(radio).toBeChecked()

  await expect(toggle(page)).toBeChecked()
  const size = (await toggle(page).boundingBox())!
  expect(Math.min(size.width, size.height)).toBeGreaterThanOrEqual(24)
  await toggle(page).click()
  await expect(toggle(page)).not.toBeChecked()
  await expect(quiz(page)).toBeHidden()
  await expect(page.getByRole("heading", { name: "Over sa" })).toHaveCount(0)

  await toggle(page).click()
  await expect(quiz(page)).toBeVisible()
  await expect(radio).toBeChecked()
  expect(errors).toEqual([])
})

test("vypnuté ostane po obnovení a v inej lekcii bez bliknutia a posunu", async ({ page }) => {
  await page.goto("/css/box-model/")
  await toggle(page).click()
  await expect(quiz(page)).toBeHidden()

  const read = await track(page)
  for (const path of ["/css/box-model/", "/css/anatomia/"]) {
    await page.goto(path)
    await waitSandboxReady(page)
    await expect(toggle(page)).not.toBeChecked()
    await expect(quiz(page)).toBeHidden()
    const { shift, firstQuiz } = await read()
    expect(firstQuiz).toBe("none")
    expect(shift).toBeLessThanOrEqual(0.05)
  }
})

test("zmena v inej karte sa prejaví hneď", async ({ page, context }) => {
  await page.goto("/css/box-model/")
  const other = await context.newPage()
  await other.goto("/css/anatomia/")
  await toggle(other).click()
  await expect(quiz(page)).toBeHidden()
  await expect(toggle(page)).not.toBeChecked()
})

test("lišta s prepínačom je bez porušení axe a nepretečie pri 360 px", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 })
  await page.goto("/css/box-model/")
  await waitSandboxReady(page)
  for (const checked of [true, false]) {
    if (!checked) await toggle(page).click()
    await expectNoAxeViolationsBothThemes(page)
    const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
    expect(over).toBeLessThanOrEqual(0)
  }
})
