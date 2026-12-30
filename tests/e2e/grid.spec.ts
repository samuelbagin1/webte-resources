import { expect, test, type Page } from "./test"

import { showResult, waitSandboxReady } from "./helpers"

const URL = "/css/grid/"
const card = (page: Page, title: string) =>
  page.locator(`[data-demo-card="${title}"]`)

test("mriežka má rozmery položiek priamo v náhľade", async ({ page }) => {
  await page.goto(`${URL}#krok-a-6`)
  await waitSandboxReady(page)
  const scene = page.locator('[data-step-scene="a"]')
  await showResult(scene)
  await expect(scene.locator("[data-cell-size]")).toHaveText([
    "584 × 40",
    "142 × 100",
    "284 × 100",
    "142 × 100",
    "584 × 34",
  ])
  await expect(
    scene.getByText("Stĺpce 142, 284, 142 px, riadky 40, 100, 34 px.")
  ).toBeAttached()
})

test("zvolená šírka náhľadu ostane aj v ďalšom kroku", async ({ page }) => {
  await page.goto(URL)
  await waitSandboxReady(page)
  const scene = page.locator('[data-step-scene="a"]')
  await showResult(scene)
  const width = scene.getByRole("group", { name: "Šírka náhľadu" }).locator("output")
  await expect(width).toHaveText("600 px")
  await scene.getByRole("slider", { name: "Šírka náhľadu" }).focus()
  await page.keyboard.press("End")
  await expect(width).toHaveText("900 px")
  const next = scene.getByRole("button", { name: "Ďalší krok" })
  await next.click()
  await next.click()
  await expect(page.getByText(/krok 3\/6/).first()).toBeVisible()
  await expect(width).toHaveText("900 px")
  // 900 − 2 × 8 okraj stránky = 884; 884 − 300 − 2 × 8 = 568.
  await expect(scene.locator("[data-step-changes]")).toContainText("150px 568px 150px")
  await scene.getByRole("button", { name: "Obnoviť šírku" }).click()
  await expect(width).toHaveText("600 px")
})

test("auto-fit mení počet stĺpcov podľa šírky aj minima", async ({ page }) => {
  await page.goto(URL)
  const box = card(page, "auto-fit")
  const columns = (name: string) =>
    box
      .locator(`[data-fit="${name}"] [role="group"] > div`)
      .evaluate(
        (el) => getComputedStyle(el).gridTemplateColumns.split(" ").length
      )
  await expect.poll(() => columns("pruzne")).toBe(2)
  await expect(box.getByText(/sa zmestia 2 stĺpce.*152 px/)).toBeVisible()

  await box.getByRole("slider", { name: "Šírka mriežky v px" }).focus()
  await page.keyboard.press("End")
  await expect.poll(() => columns("pruzne")).toBe(3)
  await expect(box.getByText(/sa zmestia 3 stĺpce/)).toBeVisible()

  await box.getByRole("slider", { name: "Najmenšia šírka karty v px" }).focus()
  await page.keyboard.press("End")
  await expect.poll(() => columns("pruzne")).toBe(2)
  expect(await columns("pevne")).toBe(3)
})

test("@media mení stĺpce v skutočnom okne a zvýrazní platné podmienky", async ({
  page,
}) => {
  await page.goto(URL)
  const box = card(page, "@media")
  await box.scrollIntoViewIfNeeded()
  const inFirstRow = () =>
    box
      .frameLocator("iframe")
      .locator(".karty > div")
      .evaluateAll(
        (all) =>
          all.filter(
            (el) =>
              el.getBoundingClientRect().top ===
              all[0].getBoundingClientRect().top
          ).length
      )
  await expect.poll(inFirstRow).toBe(1)
  await expect(box.locator("[data-marked]")).toHaveCount(0)
  for (const [device, count, lines] of [
    ["Tablet", 2, 6],
    ["Desktop", 3, 12],
  ] as const) {
    await box.getByRole("button", { name: device }).click()
    await expect.poll(inFirstRow).toBe(count)
    await expect(box.locator("[data-marked]")).toHaveCount(lines)
  }
  await box.getByRole("slider").focus()
  await page.keyboard.press("Home")
  await expect(box.getByText(/žiadna podmienka neplatí/)).toBeVisible()
  await expect(box.locator("[aria-pressed=true]")).toHaveCount(0)
})
