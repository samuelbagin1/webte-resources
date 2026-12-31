import { expect, test, type Locator } from "@playwright/test"

const URL = "/css/flexbox/"

/** Zaokrúhlené rozmery položiek v ukážke karty. */
const boxes = (card: Locator) =>
  card.locator("[data-flex-list]").evaluate((list) => {
    const from = list.getBoundingClientRect()
    return [...list.children].map((el) => {
      const { x, y, width, height } = el.getBoundingClientRect()
      return {
        x: Math.round(x - from.x),
        y: Math.round(y - from.y),
        width: Math.round(width),
        height: Math.round(height),
      }
    })
  })

const card = (page: { locator: (s: string) => Locator }, name: string) =>
  page.locator(`[data-demo-card="${name}"]`)

test("smer otočí osi, zarovnanie aj kód", async ({ page }) => {
  await page.goto(URL)
  const box = card(page, "display: flex")
  const direction = box.getByRole("group", { name: "flex-direction" })
  await expect(box.locator('[data-axis="main"]')).not.toHaveAttribute(
    "data-vertical"
  )
  await box
    .getByRole("group", { name: "justify-content" })
    .getByRole("button", { name: "center" })
    .click()
  await expect.poll(async () => (await boxes(box))[0].x).toBeGreaterThan(0)

  await direction.getByRole("button", { name: "column" }).click()
  await expect(box.locator('[data-axis="main"]')).toHaveAttribute(
    "data-vertical"
  )
  await expect(box.getByText("flex-direction: column;")).toBeVisible()
  await expect(box.getByText(/v strede zvisle/)).toBeVisible()
  await expect.poll(async () => (await boxes(box))[0]).toMatchObject({ x: 0 })
  expect((await boxes(box))[0].y).toBeGreaterThan(0)
})

test("nowrap zmenší a wrap zalomí tie isté položky", async ({ page }) => {
  await page.goto(URL)
  const box = card(page, "flex-wrap")
  const nowrap = box.locator('[data-wrap="nowrap"]')
  const wrap = box.locator('[data-wrap="wrap"]')
  const widths = async (part: Locator) =>
    (await boxes(part)).map((b) => b.width)
  await expect.poll(() => widths(nowrap)).toEqual([72, 72, 72, 72])
  await expect.poll(() => widths(wrap)).toEqual([96, 96, 96, 96])
  await expect(wrap.getByText(/Riadky sú 2/)).toBeVisible()
  await expect(box.locator("[data-marked]")).toHaveCount(4)

  await nowrap.getByRole("checkbox").click()
  await expect.poll(() => widths(nowrap)).toEqual([96, 64, 64, 64])
  await expect(nowrap.getByText(/zmenšili na 64 px/)).toBeVisible()

  await wrap.getByRole("checkbox").click()
  await expect.poll(async () => (await widths(wrap))[3]).toBe(312)

  await box.getByRole("slider").focus()
  await page.keyboard.press("Home")
  await expect(nowrap.getByText(/pretŕčajú z kontajnera/)).toBeVisible()
  await page.keyboard.press("End")
  await expect(nowrap.getByText(/netreba nič zmenšiť/)).toBeVisible()
  await expect(wrap.getByText(/do jedného riadku/)).toBeVisible()
})

test("flex-grow pripočíta diel, flex-basis: 0 delí celé miesto", async ({
  page,
}) => {
  await page.goto(URL)
  const box = card(page, "flex-grow")
  const widths = async () => (await boxes(box)).map((b) => b.width)
  const added = async () => (await widths()).map((w, i) => w - [40, 80, 120][i])
  const spread = (values: number[]) => Math.max(...values) - Math.min(...values)
  await expect.poll(async () => spread(await added())).toBeLessThanOrEqual(1)
  expect((await added())[0]).toBeGreaterThan(0)

  await box.getByRole("checkbox").click()
  await expect.poll(async () => spread(await widths())).toBeLessThanOrEqual(1)
  await box.getByRole("slider", { name: "flex-grow položky C" }).focus()
  await page.keyboard.press("ArrowRight")
  await expect
    .poll(async () => {
      const [a, , c] = await widths()
      return Math.abs(c - 2 * a)
    })
    .toBeLessThanOrEqual(2)
  await expect(box.getByText(/v pomere 1 : 1 : 2/)).toBeVisible()
})

test("margin-left: auto odsunie položku k pravému okraju", async ({ page }) => {
  await page.goto(URL)
  const box = card(page, "margin-left: auto")
  const gapBefore = async (i: number) => {
    const all = await boxes(box)
    return all[i].x - all[i - 1].x - all[i - 1].width
  }
  await expect.poll(() => gapBefore(1)).toBeGreaterThan(8)
  await box.getByRole("button", { name: "Kontakt" }).click()
  await expect.poll(() => gapBefore(1)).toBe(8)
  expect(await gapBefore(3)).toBeGreaterThan(8)
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
  ).toBeLessThanOrEqual(0)
})
