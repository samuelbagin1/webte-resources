/** Prepínač „Vysvetlenie“: na stránke ostanú popisy lekcie a sekcií a ukážky. */
import { expect, test, type Page } from "./test"

import { expectNoAxeViolationsBothThemes, showResult, trackErrors, waitSandboxReady } from "./helpers"

const toggle = (page: Page) => page.getByRole("switch", { name: "Vysvetlenie" })
const turnOff = (page: Page) => page.addInitScript(() => localStorage.setItem("webte:explanations", "off"))

test("vypnutie nechá popis, nadpisy ukážok, ukážky a zmeny", async ({ page }) => {
  const errors = trackErrors(page)
  await page.goto("/css/box-model/#krok-a-2")
  await waitSandboxReady(page)
  const scene = page.locator('[data-step-scene="a"]')
  await showResult(scene)
  const explain = scene.locator("[data-step-explain]")
  const section = (name: string) => page.getByRole("heading", { level: 2, name, exact: true })
  await expect(explain).toBeVisible()
  await expect(section("Zhrnutie")).toBeVisible()

  await toggle(page).click()
  await expect(toggle(page)).not.toBeChecked()
  await expect(explain).toBeHidden()
  // Ostanú iba popisy pred ukážkami.
  await expect(page.locator("article > p:visible")).toHaveText([
    /^Karta dostáva postupne šírku/,
    /^padding zoznamu odsunie položky/,
    /^Prepni box-sizing a sleduj/,
    /^Či prvok zaberie celý riadok/,
    /^Skús zmeniť šírku span/,
  ])
  for (const name of ["Zhrnutie", "Tailwind"]) await expect(section(name)).toHaveCount(0)
  for (const name of ["Vrstvy boxu", "Zoznam a položky", "Vyskúšaj", "display"]) await expect(section(name)).toBeVisible()
  await expect(page.getByText(/^Ako width, padding, border/)).toBeVisible()
  await expect(scene.getByRole("region", { name: "Čo sa zmenilo" })).toBeVisible()

  await toggle(page).click()
  await expect(explain).toBeVisible()
  await expect(page.getByText(/^krok 2\/6/).first()).toBeVisible()
  expect(errors).toEqual([])
})

test("Atlas HTML tagov ostane celý", async ({ page }) => {
  await turnOff(page)
  await page.goto("/html/atlas-tagov/")
  await expect(toggle(page)).not.toBeChecked()
  await expect(page.getByRole("heading", { level: 2, name: "Tagy", exact: true })).toBeVisible()
  await expect(page.getByRole("searchbox").first()).toBeVisible()
  await expect(page.getByRole("heading", { level: 2, name: "Zhrnutie" })).toHaveCount(0)
})

test("vypnuté ostane po obnovení aj v inej lekcii bez bliknutia a posunu", async ({ page }) => {
  await turnOff(page)
  await page.addInitScript(() => {
    const store = window as unknown as { shift: number; first?: string }
    store.shift = 0
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries() as (PerformanceEntry & { value: number; hadRecentInput: boolean })[]) {
        if (!entry.hadRecentInput) store.shift += entry.value
      }
    }).observe({ type: "layout-shift", buffered: true })
    new MutationObserver(() => {
      const found = document.querySelector("article [data-explanation]")
      if (found && !store.first) store.first = getComputedStyle(found).display
    }).observe(document, { childList: true, subtree: true })
  })
  for (const path of ["/css/box-model/", "/css/anatomia/"]) {
    await page.goto(path)
    await waitSandboxReady(page)
    await expect(toggle(page)).not.toBeChecked()
    const { shift, first } = await page.evaluate(() => {
      const store = window as unknown as { shift: number; first?: string }
      return { shift: store.shift, first: store.first }
    })
    expect(first).toBe("none")
    expect(shift).toBeLessThanOrEqual(0.05)
  }
})

test("zmena v inej karte sa prejaví hneď", async ({ page, context }) => {
  await page.goto("/css/box-model/")
  const other = await context.newPage()
  await other.goto("/css/anatomia/")
  // Klik pred hydratáciou sa stratí, preto sa opakuje, kým sa neprejaví.
  await expect(async () => {
    if (await toggle(other).isChecked()) await toggle(other).click()
    await expect(toggle(other)).not.toBeChecked({ timeout: 500 })
  }).toPass()
  await expect(toggle(page)).not.toBeChecked()
  await expect(page.locator("article > p:visible")).toHaveCount(5)
})

test("stránka bez vysvetlení je bez porušení axe a nepretečie pri 360 px", async ({ page }) => {
  await turnOff(page)
  await page.setViewportSize({ width: 360, height: 740 })
  await page.goto("/css/box-model/")
  await waitSandboxReady(page)
  await expectNoAxeViolationsBothThemes(page)
  const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
  expect(over).toBeLessThanOrEqual(0)
})

test("lišta s prepínačmi neprekrýva omrvinky", async ({ page, isMobile }) => {
  test.skip(isMobile, "šírky sa nastavujú v teste")
  await page.goto("/css/box-model/")
  for (const width of [375, 768, 1024, 1280]) {
    await page.setViewportSize({ width, height: 800 })
    const crumbs = (await page.locator('[data-slot="app-header"] nav').boundingBox())!
    const first = (await toggle(page).boundingBox())!
    expect(crumbs.x + crumbs.width, `${width} px`).toBeLessThanOrEqual(first.x)
  }
})

test("zmeny krokov sa vrstvia pod seba a aktuálny krok je stále vidieť", async ({ page }) => {
  const errors = trackErrors(page)
  await page.goto("/css/box-model/")
  await waitSandboxReady(page)
  const scene = page.locator('[data-step-scene="a"]')
  await showResult(scene)
  const now = scene.getByRole("region", { name: "Čo sa zmenilo" })
  const past = scene.getByRole("region", { name: "Predchádzajúce zmeny" })
  const rows: string[] = []
  for (let step = 1; step <= 6; step++) {
    await expect(scene.getByText(new RegExp(`^krok ${step}/`)).first()).toBeVisible()
    await expect(now).toHaveAttribute("aria-busy", "false")
    await expect(past.locator("ol > li")).toHaveCount(step - 1)
    for (const row of rows) await expect(past.locator(`[data-change="${row}"]`).first()).toBeAttached()
    rows.push(...(await now.locator("[data-change]").evaluateAll((all) => all.map((li) => li.getAttribute("data-change")!))))
    if (step < 6) await scene.getByRole("button", { name: "Ďalší krok" }).click()
  }
  expect(rows.length).toBeGreaterThan(5)
  // Os je posunutá na najnovší záznam a vysvetlenie ostáva v paneli celé.
  expect(await past.evaluate((node) => node.scrollHeight - node.clientHeight - node.scrollTop)).toBeLessThanOrEqual(1)
  const aside = scene.getByRole("region", { name: "Zmeny a vysvetlenie" })
  expect(await aside.evaluate((node) => node.scrollHeight - node.clientHeight)).toBeLessThanOrEqual(1)
  await expectNoAxeViolationsBothThemes(page)
  expect(errors).toEqual([])
})
