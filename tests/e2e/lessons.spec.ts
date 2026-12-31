import { expect, test } from "./test"

import { builtPageExists, lessonTargets } from "./content"
import { expectNoAxeViolationsBothThemes, showResult, trackErrors } from "./helpers"

// Lekcie sa zisťujú zo stromu obsahu pri načítaní súboru, takže nová lekcia dostane test sama.
const lessons = await lessonTargets()

test("strom obsahu nie je prázdny", () => {
  expect(lessons.length).toBeGreaterThan(0)
})

for (const { path, title } of lessons) {
  test.describe(`lekcia ${title}`, () => {
    test("načíta sa, kroky majú zmeny, bez chýb a bez porušení axe", async ({ page }) => {
      expect(builtPageExists(path), `out${path} chýba, spusti npm run build`).toBe(true)
      const errors = trackErrors(page)
      const response = await page.goto(path)
      expect(response?.status()).toBe(200)
      await expect(page.locator("h1").first()).toBeVisible()
      // Kvízy ostávajú v súboroch lekcií, na stránke nie sú (ADR 0051).
      await expect(page.locator('[data-slot="quiz"], [data-slot="radio"]')).toHaveCount(0)
      await expect(page.getByRole("switch", { name: "Testovanie" })).toHaveCount(0)

      const scenes = page.locator('[data-slot="step-player"]')
      const sceneCount = await scenes.count()
      for (let s = 0; s < sceneCount; s++) {
        const scene = scenes.nth(s)
        await scene.scrollIntoViewIfNeeded()
        // HTML, canvas, trace, modelová a úložisková scéna nemajú iframe, sieťová ho pridá až pri vykreslení stránky.
        const frameless = ["canvas", "html", "model", "network", "storage", "trace"]
        const sketch = await scene.locator("xpath=..").getAttribute("data-scene")
        if (!frameless.includes(sketch ?? "")) {
          await expect(scene.locator('[data-sandbox-ready="true"]').first()).toBeAttached()
        }

        await showResult(scene)
        if (!frameless.includes(sketch ?? "")) await expect(scene.locator("iframe")).toBeVisible()

        const stepCount = await scene.getByRole("button", { name: /^Krok \d+:/ }).count()
        expect(stepCount).toBeGreaterThan(0)
        for (let i = 0; i < stepCount; i++) {
          const log = scene.getByRole("region", { name: "Čo sa zmenilo" })
          await expect(log).toBeVisible()
          // Riadok zmeny (`li` so šípkou) alebo explicitný prázdny stav.
          await expect(log.locator("li").first().or(log.getByText("Bez viditeľnej zmeny", { exact: true }))).toBeVisible()
          if (i < stepCount - 1) await scene.getByRole("button", { name: "Ďalší krok" }).click()
        }
        await expect.poll(
          () => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth),
          { message: `Vodorovné pretečenie stránky ${path}, scéna ${s + 1}, posledný krok` }
        ).toBeLessThanOrEqual(0)
      }

      // Odkaz s nevyhodnoteným `{výrazom}` (Markdown ho v cieli odkazu neinterpoluje).
      const hrefs = await page.locator("a[href]").evaluateAll((as) => as.map((a) => a.getAttribute("href") ?? ""))
      expect(hrefs.filter((h) => /[{}]|%7B|%7D/i.test(h))).toEqual([])

      await expectNoAxeViolationsBothThemes(page)
      expect(errors).toEqual([])
    })
  })
}
