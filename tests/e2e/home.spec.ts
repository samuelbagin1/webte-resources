import { expect, test, type Page } from "./test"

import { expectNoAxeViolationsBothThemes, trackErrors } from "./helpers"

const overflow = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)

/** Zodpovie a skontroluje všetky otázky kvízu (správnosť sa nehodnotí). */
async function answerQuiz(page: Page) {
  const quiz = page.locator('[id^="kviz-"]')
  const groups = quiz.getByRole("radiogroup")
  await expect(groups.first()).toBeVisible()
  const count = await groups.count()
  for (let i = 0; i < count; i++) {
    const radio = groups.nth(i).getByRole("radio").first()
    // Pred hydratáciou klik nemá účinok, preto sa opakuje, kým sa neprejaví.
    await expect(async () => {
      await radio.click()
      await expect(radio).toBeChecked({ timeout: 500 })
    }).toPass()
    await quiz.getByRole("button", { name: "Skontrolovať" }).first().click()
  }
  await expect(quiz.getByText(/^Skóre:/)).toBeVisible()
}

test("domov bez postupu a s postupom, vymazanie s potvrdením", async ({ page }) => {
  const errors = trackErrors(page)
  await page.goto("/")
  const start = page.getByRole("link", { name: "Začni prvou lekciou" })
  await expect(start).toHaveAttribute("href", "/uvod/ako-funguje-web/")
  await expect(page.getByRole("button", { name: "Vymazať postup" })).toBeHidden()
  await expectNoAxeViolationsBothThemes(page)

  await page.goto("/html/semantika/")
  await answerQuiz(page)
  await page.goto("/css/tabulka/#krok-a-3")
  await expect(page.getByText(/krok 3\//).first()).toBeVisible()
  await page.getByRole("button", { name: "Ďalší krok" }).click()
  await expect(page).toHaveURL(/#krok-a-4$/)

  await page.goto("/")
  const main = page.getByRole("main")
  await expect(main.getByRole("link", { name: /Sémantické tagy a stavebnica.*dokončená/ })).toBeVisible()
  await expect(main.getByRole("link", { name: /Tabuľka krok po kroku.*navštívená/ })).toBeVisible()
  expect(await overflow(page)).toBeLessThanOrEqual(0)
  await expectNoAxeViolationsBothThemes(page)

  const resume = page.getByRole("link", { name: "Pokračuj", exact: true })
  await expect(resume).toHaveAttribute("href", "/css/tabulka/#krok-a-4")
  await resume.click()
  await expect(page.getByText(/krok 4\//).first()).toBeVisible()
  await expect(page.locator('[data-step-scene="a"]')).toBeInViewport()

  await page.goto("/")
  await page.getByRole("button", { name: "Vymazať postup" }).click()
  const dialog = page.getByRole("dialog", { name: "Vymazať postup?" })
  await dialog.getByRole("button", { name: "Vymazať", exact: true }).click()
  await expect(page.getByText("Postup je vymazaný.", { exact: true })).toBeVisible()
  await expect(start).toBeVisible()
  await expect(page.getByText("dokončená", { exact: true })).toHaveCount(0)
  expect(errors).toEqual([])
})

test("postup neposunie obsah domovskej stránky", async ({ page, browser, baseURL, viewport }) => {
  const heading = (target: Page) => target.getByRole("heading", { name: "0. Úvod" })
  const context = await browser.newContext({ javaScriptEnabled: false, viewport, baseURL })
  const still = await context.newPage()
  await still.goto("/")
  const before = await heading(still).boundingBox()
  await context.close()

  await page.addInitScript(() =>
    localStorage.setItem(
      "webte:progress",
      JSON.stringify({ version: 1, visited: ["css/tabulka"], finished: [], last: { lesson: "javascript/promise-async", step: "#krok-c-3" } })
    )
  )
  await page.goto("/")
  await expect(page.getByRole("link", { name: "Pokračuj", exact: true })).toBeVisible()
  expect((await heading(page).boundingBox())!.y).toBeCloseTo(before!.y, 0)
})

test("zakázané úložisko domovskú stránku nezhodí", async ({ page }) => {
  const errors = trackErrors(page)
  await page.addInitScript(() =>
    Object.defineProperty(window, "localStorage", {
      get() {
        throw new DOMException("zakázané", "SecurityError")
      },
    })
  )
  await page.goto("/")
  await expect(page.getByRole("link", { name: "Začni prvou lekciou" })).toBeVisible()
  await page.getByRole("link", { name: "Glosár pojmov" }).click()
  await expect(page.getByRole("heading", { level: 1, name: "Glosár" })).toBeVisible()
  expect(errors).toEqual([])
})

test("panel označí dokončenú lekciu a ukáže celé názvy", async ({ page, isMobile }) => {
  await page.goto("/html/semantika/")
  await answerQuiz(page)
  // Na počítači je panel rozbalený, na mobile sa otvára tlačidlom.
  if (isMobile) await page.getByRole("button", { name: "Prepnúť bočný panel" }).click()
  const link = page.getByRole("link", { name: /^Sémantické tagy a stavebnica ?, dokončená$/ })
  await expect(link).toBeVisible()
  const long = page.getByRole("link", { name: "Anatómia pravidla, pripojenie CSS a Tailwind", exact: true }).locator("span").first()
  await expect(long).toBeAttached()
  // Názov sa zalomí, nič z neho nie je orezané.
  await expect.poll(() => long.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(0)
})

test("glosár: filter, kotva, odkaz na krok", async ({ page }) => {
  const errors = trackErrors(page)
  await page.goto("/glosar/")
  await expect(page.locator("#pojem-kaskada")).toBeVisible()
  expect(await overflow(page)).toBeLessThanOrEqual(0)
  await expectNoAxeViolationsBothThemes(page)

  const filter = page.getByRole("searchbox", { name: "Filtrovať pojmy" })
  await expect(async () => {
    await filter.fill("")
    await filter.fill("kaskada")
    await expect(page.locator("#pojem-rem")).toHaveCount(0, { timeout: 500 })
  }).toPass()
  await expect(page.locator("#pojem-kaskada")).toBeVisible()
  await filter.fill("xyzxyz")
  await expect(page.getByText("Žiadny pojem nezodpovedá filtru.", { exact: true })).toBeVisible()
  await filter.fill("kaskada")
  await page.locator("#pojem-kaskada").getByRole("link").click()
  await expect(page).toHaveURL(/\/css\/specificita\/#krok-a-6$/)
  await expect(page.getByText(/krok 6\//).first()).toBeVisible()
  await expect(page.locator('[data-step-scene="a"]')).toBeInViewport()
  expect(errors).toEqual([])
})

test("vyhľadávanie nájde pojem a otvorí jeho kotvu", async ({ page }) => {
  await page.goto("/css/")
  const dialog = page.getByRole("dialog")
  await expect(async () => {
    await page.getByRole("button", { name: "Hľadať" }).click()
    await expect(dialog).toBeVisible({ timeout: 500 })
  }).toPass()
  await dialog.getByRole("combobox").fill("zlucovanie marginov")
  await dialog.getByRole("option", { name: /zlučovanie marginov.*Pojem v glosári/ }).click()
  await expect(page).toHaveURL(/\/glosar\/#pojem-zlucovanie-marginov$/)
  await expect(page.locator("#pojem-zlucovanie-marginov")).toBeInViewport()
})

test("pojem v lekcii sa otvorí klávesnicou alebo ťuknutím", async ({ page, isMobile }) => {
  const errors = trackErrors(page)
  await page.goto("/javascript/kopie/")
  const term = page.getByRole("button", { name: "prototyp", exact: true })
  const link = page.getByRole("link", { name: "Otvoriť v glosári" })
  await expect(async () => {
    if (isMobile) await term.tap()
    else {
      await term.focus()
      await page.keyboard.press("Enter")
    }
    await expect(link).toBeVisible({ timeout: 500 })
  }).toPass()
  expect(await overflow(page)).toBeLessThanOrEqual(0)
  await expectNoAxeViolationsBothThemes(page)
  await link.click()
  await expect(page).toHaveURL(/\/glosar\/#pojem-prototyp$/)
  await expect(page.locator("#pojem-prototyp")).toBeInViewport()
  expect(errors).toEqual([])
})
