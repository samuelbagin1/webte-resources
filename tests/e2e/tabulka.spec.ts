import { expect, test, type Page } from "@playwright/test"

import {
  expectNoAxeViolations,
  settledRows,
  showCode,
  showResult,
  trackErrors,
  waitSandboxReady,
} from "./helpers"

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
  await waitSandboxReady(page)
  await showResult(page)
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
  await waitSandboxReady(page)
  await showResult(page)
  // Nový iframe sa vykreslí od začiatku; scéna ho dorovná na aktuálny krok.
  await expect
    .poll(async () => JSON.stringify(await cellStyles(page)), { timeout: 15_000 })
    .toBe(JSON.stringify(css))
})

/** Krok vpred (predpoveď preskočí) a riadky panelu po dobehnutí. */
async function nextStep(page: Page) {
  await page.getByRole("button", { name: "Ďalší krok" }).click()
  await skipPredict(page)
}

async function skipPredict(page: Page) {
  const skip = page.getByRole("button", { name: "Preskočiť" })
  if (await skip.isVisible()) await skip.click()
}

/** Riadky panelu v krokoch 1..n tak, ako ich vidí študent, ktorý ide po poradí. */
async function rowsByStepping(page: Page, n: number) {
  const scene = page.locator('[data-slot="step-player"]').first()
  const rows = [await settledRows(scene)]
  for (let i = 1; i < n; i++) {
    await nextStep(page)
    await expect(page.getByText(new RegExp(`krok ${i + 1}/`)).first()).toBeVisible()
    rows.push(await settledRows(scene))
  }
  return rows
}

/** Automatická šírka tabuľky sa medzi meraniami líši o 0,1 px (294.9 a 295), porovnávajú sa celé pixely. */
function wholePixels(rows: string[]) {
  return rows.map((row) => row.replace(/\d+\.\d+(?=px)/g, (v) => String(Math.round(Number(v)))))
}

test("panel zmien ukazuje účinok kroku aj po odkaze, skoku a návrate", async ({ page }) => {
  await page.goto(URL)
  await waitSandboxReady(page)
  await showResult(page)
  const expected = await rowsByStepping(page, 8)
  expect(expected[5].length).toBeGreaterThan(0)
  const scene = page.locator('[data-slot="step-player"]').first()
  const goTo = async (n: number) => {
    await page.getByRole("button", { name: new RegExp(`^Krok ${n}:`) }).click()
    await skipPredict(page)
    expect(wholePixels(await settledRows(scene)), `krok ${n}`).toEqual(wholePixels(expected[n - 1]))
  }
  await goTo(6) // späť o dva
  await goTo(1)
  await goTo(8) // skok dopredu cez viac krokov
  await goTo(7) // späť o jeden
  // Priamy odkaz na krok.
  await page.goto("/")
  await page.goto(`${URL}#krok-a-6`)
  await waitSandboxReady(page)
  await showResult(page)
  await skipPredict(page)
  expect(wholePixels(await settledRows(scene)), "odkaz na krok 6").toEqual(wholePixels(expected[5]))
})

test("počas zacielenia panel neukazuje riadky predchádzajúceho kroku", async ({ page }) => {
  await page.goto(URL)
  await waitSandboxReady(page)
  await showResult(page)
  const scene = page.locator('[data-slot="step-player"]').first()
  const first = await settledRows(scene)
  expect(first.length).toBeGreaterThan(0)
  await nextStep(page)
  const now = await scene.getByRole("region", { name: "Čo sa zmenilo" }).locator("li").allInnerTexts()
  expect(now.filter((row) => first.includes(row))).toEqual([])
})

test("T prepne CSS a Tailwind, ? otvorí zoznam skratiek", async ({ page, isMobile }) => {
  test.skip(!!isMobile, "klávesnica je desktopová funkcia")
  await page.goto(URL)
  await waitSandboxReady(page)
  await page.keyboard.press("t")
  await expect(page.getByRole("tab", { name: "Tailwind" })).toHaveAttribute("aria-selected", "true")
  await page.keyboard.press("t")
  await expect(page.getByRole("tab", { name: "CSS" })).toHaveAttribute("aria-selected", "true")
  await page.keyboard.press("?")
  const dialog = page.getByRole("dialog", { name: "Klávesové skratky" })
  await expect(dialog).toBeVisible()
  for (const scheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme: scheme })
    await page.waitForTimeout(400)
    await expectNoAxeViolations(page)
  }
  await page.keyboard.press("Escape")
  await expect(dialog).toBeHidden()
})
