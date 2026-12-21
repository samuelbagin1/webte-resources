import { expect, test, type Page } from "@playwright/test"

import { showCode, showResult, trackErrors, waitSandboxReady } from "./helpers"

const URL = "/css/tabulka/"
const PROPS = ["backgroundColor", "color", "textAlign", "fontWeight", "borderTopWidth", "paddingTop"]

/** Vypočítané štýly zopár buniek v iframe náhľadu. */
async function cellStyles(page: Page) {
  const frame = page.frameLocator("iframe").first()
  await expect(frame.locator("td").first()).toBeVisible()
  return frame.locator("table").evaluate((table, props) => {
    const pick = (el: Element) => {
      const cs = getComputedStyle(el)
      return props.map((p) => cs[p as keyof CSSStyleDeclaration] as string)
    }
    const cells = [
      table.querySelector("tr:nth-child(1) th"),
      table.querySelector("tr:nth-child(2) td:nth-child(1)"),
      table.querySelector("tr:nth-child(3) td:nth-child(4)"),
      table.querySelector("tr:nth-child(4) td:nth-child(2)"),
      table.querySelector("tr:last-child td:last-child"),
    ]
    return cells.map((c) => (c ? pick(c) : null))
  }, PROPS)
}

async function goToLastStep(page: Page) {
  const dots = page.getByRole("button", { name: /^Krok \d+:/ })
  const count = await dots.count()
  for (let i = 0; i < count; i++) {
    const skip = page.getByRole("button", { name: "Preskočiť" })
    if (await skip.isVisible()) await skip.click()
    if (i < count - 1) await page.getByRole("button", { name: "Ďalší krok" }).click()
  }
}

test("hash #krok-a-6 otvorí šiesty krok", async ({ page }) => {
  await page.goto(`${URL}#krok-a-6`)
  await showResult(page)
  await waitSandboxReady(page)
  await expect(page.getByText(/krok 6\/\d+/).first()).toBeVisible()
  await expect(page.getByRole("button", { name: /^Krok 6:/ })).toHaveAttribute("data-current", /.*/)
})

test("šípka doprava posunie o krok", async ({ page, isMobile }) => {
  test.skip(!!isMobile, "klávesnica je desktopová funkcia")
  await page.goto(URL)
  await waitSandboxReady(page)
  await expect(page.getByText(/krok 1\/\d+/).first()).toBeVisible()
  await page.getByRole("button", { name: "Ďalší krok" }).focus()
  await page.keyboard.press("ArrowRight")
  await expect(page.getByText(/krok 2\/\d+/).first()).toBeVisible()
})

test("Tailwind záložka dá v poslednom kroku rovnaký vzhľad ako CSS", async ({ page }) => {
  trackErrors(page)
  await page.goto(URL)
  await waitSandboxReady(page)
  await showResult(page)
  await goToLastStep(page)
  // Zmena sa aplikuje po „zacielení“; počkáme, kým je vidieť hlavičku z posledného kroku.
  await expect
    .poll(async () => (await cellStyles(page))[0]?.[0], { timeout: 15_000 })
    .toBe("rgb(0, 0, 0)")
  const css = await cellStyles(page)

  await showCode(page)
  await page.getByRole("tab", { name: "Tailwind" }).click()
  await showResult(page)
  await waitSandboxReady(page)
  // Nový iframe sa vykreslí od začiatku; scéna ho dorovná na aktuálny krok.
  await expect
    .poll(async () => JSON.stringify(await cellStyles(page)), { timeout: 15_000 })
    .toBe(JSON.stringify(css))
})
