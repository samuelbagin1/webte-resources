import { expect, test } from "@playwright/test"

import { expectNoAxeViolationsBothThemes, trackErrors } from "./helpers"

for (const [name, path] of [
  ["domov", "/"],
  ["kapitola", "/css/"],
  ["glosár", "/glosar/"],
] as const) {
  test.describe(name, () => {
    test("načíta sa bez chýb a bez porušení axe", async ({ page }) => {
      const errors = trackErrors(page)
      const response = await page.goto(path)
      expect(response?.status()).toBe(200)
      await expect(page.locator("h1").first()).toBeVisible()
      await expectNoAxeViolationsBothThemes(page)
      expect(errors).toEqual([])
    })

    test("Ctrl+K otvorí vyhľadávanie", async ({ page, isMobile }) => {
      test.skip(!!isMobile, "skratka je desktopová")
      await page.goto(path)
      await page.waitForLoadState("networkidle")
      await page.keyboard.press("Control+k")
      await expect(page.getByRole("dialog")).toBeVisible()
    })
  })
}
