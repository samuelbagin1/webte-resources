import { expect, test, type Page } from "./test"

import {
  expectNoAxeViolations,
  settledRows,
  showCode,
  showResult,
  trackErrors,
  waitSandboxReady,
} from "./helpers"

const URL = "/css/tabulka/"
/** Lekcie majú kód v stĺpcoch, záložky CSS a Tailwind má ukážka v katalógu. */
const TABS_URL = "/katalog/#timeline"
const tabbed = (page: Page) => page.locator('[data-slot="playground"][aria-label="2015: flexbox"]')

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

/** Rozloženie a poloha položiek v náhľade ukážky so záložkami. */
async function layout(page: Page) {
  const list = tabbed(page).frameLocator("iframe").locator("ul")
  await expect(list).toBeVisible()
  return list.evaluate((el) => {
    const { display, columnGap } = getComputedStyle(el)
    const boxes = [...el.children].map((item) => {
      const box = item.getBoundingClientRect()
      return [box.x, box.y, box.width, box.height].map(Math.round)
    })
    return JSON.stringify([display, columnGap, boxes])
  })
}

test("Tailwind záložka dá rovnaký vzhľad ako CSS", async ({ page }) => {
  trackErrors(page)
  await page.goto(TABS_URL)
  const lab = tabbed(page)
  await lab.scrollIntoViewIfNeeded()
  await showResult(lab)
  await expect.poll(() => layout(page), { timeout: 15_000 }).toContain('"flex","8px"')
  const css = await layout(page)

  await showCode(lab)
  await lab.getByRole("tab", { name: "Tailwind" }).click()
  await showResult(lab)
  await expect.poll(() => layout(page), { timeout: 15_000 }).toBe(css)
})

/** Krok vpred a riadky panelu po dobehnutí. */
async function nextStep(page: Page) {
  await page.getByRole("button", { name: "Ďalší krok" }).click()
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

test("? otvorí zoznam skratiek", async ({ page, isMobile }) => {
  test.skip(!!isMobile, "klávesnica je desktopová funkcia")
  await page.goto(URL)
  await waitSandboxReady(page)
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

test("nth-child: vzorec a pseudotrieda vyfarbia skutočné odseky", async ({ page }) => {
  await page.goto(URL)
  const lab = page.locator('[data-slot="nth-playground"]')
  await lab.scrollIntoViewIfNeeded()
  const yellow = () =>
    lab.locator("[data-nth-sample]").evaluate((box) =>
      [...box.children].flatMap((el, i) => (getComputedStyle(el).backgroundColor === "rgb(255, 225, 0)" ? [i + 1] : []))
    )
  const marked = () =>
    lab.locator("[data-nth-sample]").evaluate((box) =>
      [...box.children].flatMap((el, i) => (el.hasAttribute("data-matched") ? [i + 1] : []))
    )
  const press = (name: string) => lab.getByRole("button", { name, exact: true }).click()
  await expect.poll(yellow).toEqual([4, 6, 8])
  // Klik spred hydratácie nič neurobí, preto sa opakuje.
  await expect(async () => {
    await press(":nth-of-type")
    expect(await yellow()).toEqual([3, 6])
  }).toPass()
  await expect(lab.getByTestId("nth-orders")).toHaveText("2n → 2, 4")
  await expect(lab.getByRole("region", { name: "HTML s CSS" })).toContainText("<h4>Nadpis</h4>")
  await press("Externý")
  await expect(lab.getByRole("region", { name: "styly.css" })).toContainText("p:nth-of-type(2n)")
  await expect(lab.getByRole("region", { name: "index.html" }).locator("[data-marked]")).toHaveCount(2)
  for (const kind of [":nth-child", ":nth-of-type", ":nth-last-child"]) {
    await press(kind)
    for (const formula of ["odd", "even", "3n", "n+3", "-n+3"]) {
      await press(formula)
      // Výber prehliadača a popis pri prvku musia sedieť.
      expect(await marked(), `${kind}(${formula})`).toEqual(await yellow())
    }
  }
  await lab.getByRole("textbox").fill("2x")
  await expect(lab.getByRole("status")).toContainText("Neplatný vzorec")
  await expect(lab.getByTestId("nth-orders")).toContainText("-n+3")
})
