/** Lekcia o texte: prepočet jednotiek a živé stavy odkazu. */
import { expect, test } from "./test"

test("posuvník zmení text aj všetky jednotky", async ({ page }) => {
  await page.goto("/css/text/")
  const units = page.locator('[data-slot="font-units"]')
  await units.getByRole("slider").focus()
  for (let i = 0; i < 6; i++) await page.keyboard.press("ArrowRight")
  await expect(units.getByTestId("font-sample")).toHaveCSS("font-size", "30px")
  for (const value of ["1.875rem", "1.5em", "text-3xl"]) await expect(units.getByText(value, { exact: true })).toBeVisible()
})

test("odkazy v tabuľke reagujú na skutočné stavy", async ({ page, isMobile }) => {
  test.skip(isMobile, "dotyk nemá hover")
  await page.goto("/css/text/")
  const table = page.locator('[data-slot="link-states-table"]')
  const link = (id: string) => table.locator(`[data-state-row="${id}"] a`)
  const [pink, blue, green] = ["rgb(214, 0, 108)", "rgb(0, 85, 255)", "rgb(0, 128, 0)"]
  await link("hover").hover()
  await expect(link("hover")).toHaveCSS("color", blue)
  await link("active").hover()
  await expect(link("active")).toHaveCSS("color", pink)
  await page.mouse.down()
  await expect(link("active")).toHaveCSS("color", green)
  await page.mouse.up()
  await link("poradie").hover()
  await expect(link("poradie")).toHaveCSS("color", blue)
  const top = () => page.evaluate(() => window.scrollY)
  const before = await top()
  await link("visited").click()
  await expect(page).toHaveURL(/#navstiveny$/)
  expect(await top()).toBe(before)
})
