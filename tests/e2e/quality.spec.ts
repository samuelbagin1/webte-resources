import { expect, test, type Page } from "./test"

import { builtPageExists, lessonTargets } from "./content"
import { expectNoAxeViolationsBothThemes, trackErrors, waitSandboxReady } from "./helpers"

const lessons = await lessonTargets()
const chapters = [...new Set(lessons.map((l) => `/${l.chapter}/`))]
const PAGES = ["/", "/glosar/", "/pre-ai-asistentov/", "/katalog/", "/neexistuje/", ...chapters, ...lessons.map((l) => l.path)]

/** Sčítava posuny rozloženia bez vstupu používateľa; volať pred `goto`. */
async function trackShifts(page: Page) {
  await page.addInitScript(() => {
    const store = window as unknown as { shift: number }
    store.shift = 0
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries() as (PerformanceEntry & { value: number; hadRecentInput: boolean })[]) {
        if (!entry.hadRecentInput) store.shift += entry.value
      }
    }).observe({ type: "layout-shift", buffered: true })
  })
  return () => page.evaluate(() => (window as unknown as { shift: number }).shift)
}

test.describe("posun rozloženia", () => {
  // Limit 0,1 je hranica „dobrého“ CLS; vzorové stránky sú hlboko pod ňou, preto je limit prísnejší.
  for (const [path, limit] of [
    ["/css/tabulka/", 0.05],
    ["/css/tabulka/#krok-a-6", 0.05],
    ["/dom/od-html-k-pixelom/", 0.01],
  ] as const) {
    test(`načítanie a krokovanie ${path}`, async ({ page }) => {
      const shift = await trackShifts(page)
      await page.goto(path)
      await waitSandboxReady(page)
      const next = page.getByRole("button", { name: "Ďalší krok" }).first()
      for (let i = 0; i < 3; i++) {
        await next.click()
        // Posun po 500 ms od kliknutia sa už ráta.
        await page.waitForTimeout(800)
      }
      expect(await shift()).toBeLessThan(limit)
    })
  }
})

/** HTML odseknuté tesne pred bočným panelom prvej scény. */
function beforeAside(html: string) {
  const inner = html.search(/data-slot="scene-(tools|aside)"/)
  return html.slice(0, html.lastIndexOf("<div", html.lastIndexOf("<div", inner) - 1))
}

// Bočný panel je v HTML až za kódom, preto ho prvé vykreslenie na pomalej sieti ešte nemá.
for (const path of ["/css/tabulka/", "/dom/hladanie/"]) {
  test(`kód neuskočí, keď príde bočný panel ${path}`, async ({ browser, baseURL }, info) => {
    test.skip(info.project.name !== "desktop", "na mobile je panel pod kódom")
    const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 1280, height: 720 } })
    const page = await context.newPage()
    const code = page.locator('[data-slot="scene-code"]').first()
    await page.goto(path)
    const whole = await code.boundingBox()
    await page.route(`**${path}`, async (route) => {
      const response = await route.fetch()
      await route.fulfill({ response, body: beforeAside(await response.text()) })
    })
    await page.goto(path)
    await expect(page.locator('[data-slot="scene-aside"]')).toHaveCount(0)
    const partial = await code.boundingBox()
    expect([partial?.x, partial?.width]).toEqual([whole?.x, whole?.width])
    await context.close()
  })
}

test.describe("celý web", () => {
  test.beforeEach(({}, info) => {
    test.skip(info.project.name !== "mobile", "šírku si test nastavuje sám, stačí jeden beh")
  })

  test("žiadna stránka na šírke 360 px nepretečie do strán", async ({ page }) => {
    test.setTimeout(180_000)
    await page.setViewportSize({ width: 360, height: 740 })
    const wide: string[] = []
    for (const path of PAGES) {
      if (path !== "/neexistuje/") expect(builtPageExists(path), `out${path} chýba`).toBe(true)
      await page.goto(path)
      const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
      if (over > 0) wide.push(`${path}: ${over} px`)
    }
    expect(wide).toEqual([])
  })

  test("stránky kapitol a chyby 404 majú názov a nemajú porušenia axe", async ({ page }) => {
    test.setTimeout(180_000)
    for (const path of chapters) {
      await page.goto(path)
      await expectNoAxeViolationsBothThemes(page)
    }
    const response = await page.goto("/neexistuje/")
    expect(response?.status()).toBe(404)
    await expect(page).toHaveTitle("Stránka sa nenašla · WEBTE")
    await expectNoAxeViolationsBothThemes(page)
  })
})

test("klávesnica: preskočenie na obsah a návrat fokusu z vyhľadávania", async ({ page, isMobile }) => {
  test.skip(!!isMobile, "klávesnica je desktopová")
  const errors = trackErrors(page)
  await page.goto("/css/tabulka/")
  await page.waitForLoadState("networkidle")
  await page.keyboard.press("Tab")
  const skip = page.getByRole("link", { name: "Preskočiť na obsah" })
  await expect(skip).toBeFocused()
  await page.keyboard.press("Enter")
  await expect(page.locator("#obsah")).toBeFocused()

  const opener = page.getByRole("button", { name: /Hľadať/ })
  await opener.focus()
  await page.keyboard.press("Enter")
  await expect(page.getByRole("dialog")).toBeVisible()
  await page.keyboard.press("Escape")
  await expect(page.getByRole("dialog")).toBeHidden()
  await expect(opener).toBeFocused()
  expect(errors).toEqual([])
})
