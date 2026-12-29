import { expect, test, type Locator } from "./test"

import { waitSandboxReady } from "./helpers"

/** Kontrast (WCAG) dvoch farieb tak, ako ich prehliadač zloží na plátne. */
function contrasts(field: Locator) {
  return field.evaluate((el) => {
    const canvas = document.createElement("canvas")
    const ctx = canvas.getContext("2d", { willReadFrequently: true })!
    const paint = (...colors: string[]) => {
      ctx.clearRect(0, 0, 1, 1)
      for (const c of colors) {
        ctx.fillStyle = c
        ctx.fillRect(0, 0, 1, 1)
      }
      const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data
      const lin = [r, g, b].map((v) => {
        const s = v / 255
        return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
      })
      return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2]
    }
    const ratio = (a: number, b: number) =>
      (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
    const page = getComputedStyle(document.body).backgroundColor
    const style = getComputedStyle(el)
    const around = paint(page)
    const surfaces = [page]
    for (let node = el.parentElement; node; node = node.parentElement) {
      surfaces.splice(1, 0, getComputedStyle(node).backgroundColor)
    }
    const ring = /(rgb\([^)]*\)|oklab\([^)]*\)|color\([^)]*\)) 0px 0px 0px 1px/.exec(style.boxShadow)?.[1]
    return {
      ring: ring ? ratio(paint(...surfaces, ring), paint(...surfaces)) : 0,
      border: ratio(paint(page, style.borderTopColor), around),
      fill: ratio(paint(page, style.backgroundColor), around),
    }
  })
}

for (const scheme of ["light", "dark"] as const) {
  test(`textové pole má svetlú výplň a okraj 3:1 (${scheme})`, async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme: scheme })
    await page.goto("/css/selektory/")
    const field = page.locator('input[type="text"], input:not([type])').first()
    await field.scrollIntoViewIfNeeded()
    await field.blur()
    const { border, fill } = await contrasts(field)
    expect(border).toBeGreaterThanOrEqual(3)
    expect(fill).toBeLessThan(1.3)
  })
}

test("zbalený bočný panel neukazuje orezaný text loga", async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, "na mobile sa panel nezbaľuje na ikony")
  await page.goto("/css/selektory/")
  const logo = page.locator('[data-slot="sidebar-header"] a')
  await expect(logo.locator("span")).not.toHaveCSS("width", "1px")
  // Po zbalení ostane text iba pre čítače.
  await expect(async () => {
    await page.keyboard.press("ControlOrMeta+b")
    await expect(page.locator('[data-slot="sidebar"]')).toHaveAttribute("data-state", "collapsed", { timeout: 500 })
  }).toPass()
  await expect(logo).toHaveAccessibleName("WEBTE")
  await expect(logo.locator("span")).toHaveCSS("width", "1px")
  await page.keyboard.press("ControlOrMeta+b")
  await expect(logo.locator("span")).not.toHaveCSS("width", "1px")
})

test("prázdny prepínač v kvíze má okraj 3:1", async ({ page }) => {
  await page.goto("/css/anatomia/")
  // Iné prvky s rolou `radio` (prepínače ovládačov) majú vlastný štýl.
  const radio = page.locator('[data-slot="radio"]').first()
  // Po hydratácii sa prvok vymení, odpojený prvok nemá štýly.
  await waitSandboxReady(page)
  await expect.poll(async () => (await contrasts(radio)).border).toBeGreaterThanOrEqual(3)
  expect((await contrasts(radio)).fill).toBeLessThan(1.3)
})

test("jazdec posuvníka má obrys 3:1", async ({ page }) => {
  await page.goto("/css/anatomia/")
  const thumb = page.locator('[data-slot="slider-thumb"]').first()
  await thumb.scrollIntoViewIfNeeded()
  // Obrys je tieň s rozostupom 1 px; porovná sa s plochou pod jazdcom.
  await expect.poll(async () => (await contrasts(thumb)).ring).toBeGreaterThanOrEqual(3)
})
