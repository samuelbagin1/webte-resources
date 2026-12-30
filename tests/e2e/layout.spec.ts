import { expect, test, type Locator } from "@playwright/test"

const URL = "/css/layout/"

async function box(locator: Locator) {
  const rect = await locator.boundingBox()
  if (!rect) throw new Error("Prvok nemá rozmery")
  return rect
}

test("float obteká obrázok a clear pošle odsek pod neho", async ({ page }) => {
  await page.goto(URL)
  const card = page.locator('[data-demo-card="float"]')
  const image = card.locator("[data-float-image]")
  const second = card.locator("[data-float-second]")
  const below = async () =>
    (await box(second)).y >= (await box(image)).y + (await box(image)).height
  const left = (await box(image)).x
  expect(await below()).toBe(false)

  await card.getByRole("button", { name: "right" }).click()
  await expect(card.getByText("float: right;")).toBeVisible()
  await expect.poll(async () => (await box(image)).x > left + 100).toBe(true)

  await card.getByRole("checkbox").click()
  await expect(card.getByText('<p class="clear-both">')).toBeVisible()
  await expect.poll(below).toBe(true)
})

test("posuvníky hýbu štítkom aj kódom, rodič mení vzťažný bod", async ({
  page,
}) => {
  await page.goto(URL)
  const card = page.locator('[data-demo-card="absolute"]')
  const tag = card.locator("[data-position-tag]")
  const start = await box(tag)
  await card.getByRole("slider", { name: "absolute: left v px" }).focus()
  await page.keyboard.press("ArrowRight")
  await expect(card.getByText("left: 4px;")).toBeVisible()
  await expect(card.getByText('class="absolute top-0 left-1"')).toBeVisible()
  await expect
    .poll(async () => Math.round((await box(tag)).x - start.x))
    .toBe(4)

  await card.getByRole("checkbox").click()
  await expect(card.getByText('<div class="relative">')).toBeVisible()
  await expect
    .poll(async () => Math.round((await box(tag)).x - start.x))
    .toBe(44)
})

test("fixed a sticky držia pri posune ukážky", async ({ page }) => {
  await page.goto(URL)
  for (const id of ["fixed", "sticky"]) {
    const card = page.locator(`[data-demo-card="${id}"]`)
    const scroller = card.getByRole("group", { name: `Ukážka ${id}` })
    await scroller.scrollIntoViewIfNeeded()
    const offset = async () =>
      Math.round(
        (await box(card.locator("[data-position-tag]"))).y -
          (await box(scroller)).y
      )
    const before = await offset()
    await scroller.evaluate((el) => el.scrollTo(0, 150))
    await expect.poll(offset).toBe(id === "fixed" ? before : 0)
  }
})

test("lekcia sa na šírku neposúva", async ({ page }) => {
  await page.goto(URL)
  await expect(page.locator("[data-demo-card]")).toHaveCount(5)
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
  ).toBeLessThanOrEqual(0)
})
