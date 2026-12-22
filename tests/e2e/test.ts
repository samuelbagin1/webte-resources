import { test as base } from "@playwright/test"

export { expect, type Locator, type Page } from "@playwright/test"

/**
 * `test` pre všetky E2E: `page.goto` sa skončí, až keď React pripojil obsluhu
 * na každé tlačidlo a pole. HTML zo servera je viditeľné skôr a klik pred
 * hydratáciou by sa stratil; pri záťaži to náhodne zhadzovalo testy.
 * `__reactProps$…` je interný kľúč, ktorý React zapíše na hydratovaný prvok.
 */
export const test = base.extend({
  page: async ({ page }, provide) => {
    const goto = page.goto.bind(page)
    page.goto = async (url, options) => {
      const response = await goto(url, options)
      await page.waitForFunction(() =>
        [...document.querySelectorAll("button, input, select, textarea")].every((element) =>
          Object.keys(element).some((key) => key.startsWith("__reactProps$"))
        )
      )
      return response
    }
    await provide(page)
  },
})
