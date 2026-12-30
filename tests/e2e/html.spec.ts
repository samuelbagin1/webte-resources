import { expect, test, type Page } from "./test"

import { expectNoAxeViolationsBothThemes } from "./helpers"

const builder = (page: Page) => page.locator('[data-slot="builder"]')
const add = (page: Page, tag: string) =>
  builder(page)
    .getByRole("region", { name: "Paleta tagov" })
    .getByRole("button", { name: new RegExp(`^<${tag}>`) })
    .click()
const code = (page: Page) =>
  builder(page).getByRole("region", { name: "Kód postavenej stránky" })
const list = (page: Page, name: string) =>
  builder(page).locator(`ul[aria-label="Obsah ${name}"]`)

test.describe("stavebnica", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/html/kostra/")
    await add(page, "header")
    await add(page, "footer")
  })

  test("klávesnicou presunie blok a oznámi porušené pravidlo", async ({
    page,
  }) => {
    const handle = builder(page).getByRole("button", { name: /^Blok header/ })
    await handle.focus()
    await page.keyboard.press("Space")
    await expect(page.getByText(/^Uchopené: header/)).toBeAttached()
    await page.keyboard.press("ArrowRight")
    await page.keyboard.press("Space")
    await expect(
      list(page, "footer").locator("[data-block=header]")
    ).toBeVisible()
    await expect(handle).toBeFocused()
    await expect(
      builder(page).getByRole("region", { name: "Kontrola pravidiel" })
    ).toContainText("nesmie byť vnorený do footer")
    await expectNoAxeViolationsBothThemes(page)
  })

  test("ťahaním vloží blok do vnoreného zoznamu", async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, "ťahanie myšou")
    // Paleta aj cieľ musia byť naraz v okne, ukazovateľ inam nedosiahne.
    await page.setViewportSize({ width: 1280, height: 1100 })
    const source = builder(page)
      .getByRole("region", { name: "Paleta tagov" })
      .getByRole("button", { name: /^<h1>/ })
    await source.scrollIntoViewIfNeeded()
    const from = (await source.boundingBox())!
    await page.mouse.move(from.x + 10, from.y + 10)
    await page.mouse.down()
    // Náhľad vloženia posúva bloky, preto sa cieľ meria znova počas ťahania.
    for (let i = 0; i < 3; i++) {
      const to = (await list(page, "header").boundingBox())!
      await page.mouse.move(to.x + to.width / 2, to.y + to.height / 2, {
        steps: 10,
      })
    }
    await page.mouse.up()
    await expect(list(page, "header").locator("[data-block=h1]")).toBeVisible()
    await expect(code(page)).toContainText("Nadpis stránky")
  })

  test("bez ťahania presunie blok cez ponuku", async ({ page }) => {
    await builder(page)
      .getByRole("button", { name: "Presuň do… (header)" })
      .click()
    await page.getByRole("menuitem", { name: "footer" }).click()
    await expect(
      list(page, "footer").locator("[data-block=header]")
    ).toBeVisible()
  })
})

test.describe("atlas tagov", () => {
  test("filter a detail s predvoleným štýlom", async ({ page }) => {
    await page.goto("/html/atlas-tagov/")
    const atlas = page.locator('[data-slot="tag-atlas"]')
    await atlas.getByRole("searchbox").fill("<h1>")
    await expect(atlas.getByRole("status")).toContainText("Zobrazené tagy: 1 z")
    await atlas.getByRole("button", { name: "Detail prvku h1" }).click()
    const sheet = page.getByRole("dialog")
    await expect(sheet).toContainText("32px")
    await expect(sheet).toContainText("21.4px")
    await expectNoAxeViolationsBothThemes(page)
    await page.keyboard.press("Escape")
    await expect(sheet).toBeHidden()
  })

  test("bunka je zvýraznená v celej tabuľke, meranie ukáže predvolený štýl", async ({ page }) => {
    await page.goto("/html/atlas-tagov/")
    const atlas = page.locator('[data-slot="tag-atlas"]')
    await atlas.getByRole("searchbox").fill("<td>")
    await atlas.getByRole("button", { name: "Detail prvku td", exact: true }).click()
    const sheet = page.getByRole("dialog")
    const cell = sheet.frameLocator("iframe").locator("td").first()
    await expect(cell).toHaveCSS("color", "rgb(29, 78, 216)")
    await expect(cell).toHaveCSS("font-weight", "700")
    await expect(sheet.locator("pre mark")).toHaveCount(8)
    await expect(sheet).toContainText("table-cell")
    await expect(sheet).not.toContainText("rgb(29, 78, 216)")
    await expectNoAxeViolationsBothThemes(page)
  })

  test("štítky display sa zhodujú s prehliadačom", async ({ page }) => {
    await page.goto("/html/atlas-tagov/")
    const cards = page.locator('[data-slot="tag-atlas"] li:has(iframe)')
    await expect(cards.first()).toBeVisible()
    const wrong = await cards.evaluateAll(async (items) => {
      const out: string[] = []
      for (const item of items) {
        const name = item.querySelector("h3")!.textContent!.slice(1, -1)
        const frame = document.createElement("iframe")
        frame.srcdoc = item.querySelector("iframe")!.srcdoc
        document.body.append(frame)
        await new Promise((r) => (frame.onload = r))
        const el = frame.contentDocument!.querySelector(name)!
        const real = frame.contentWindow!.getComputedStyle(el).display
        const badge = [...item.querySelectorAll("span")]
          .map((s) => s.textContent!)
          .find((t) => t.startsWith("display: "))!
        if (badge !== `display: ${real}`)
          out.push(`${name}: ${badge} / ${real}`)
        frame.remove()
      }
      return out
    })
    expect(wrong).toEqual([])
  })
})

test("prechod myšou po riadku HTML zvýrazní prvok v náhľade", async ({ page, isMobile }) => {
  test.skip(isMobile, "na dotykovej obrazovke nie je kurzor")
  await page.goto("/html/kostra/#krok-a-8")
  const scene = page.locator('[data-step-scene="a"]')
  const lit = scene.frameLocator("iframe").locator('[data-sbx-hl="hover"]')
  const line = (text: string) => scene.locator("[data-line]", { hasText: text })
  for (const [text, tag] of [["<nav>", "nav"], ["<h2>", "h2"], ["</main>", "main"]]) {
    // Prepojenie funguje až po pripravení náhľadu.
    await expect(async () => {
      await page.mouse.move(0, 0)
      await line(text).hover()
      await expect(lit).toHaveCount(1, { timeout: 500 })
    }).toPass()
    expect(await lit.evaluate((el) => el.localName)).toBe(tag)
  }
  await page.mouse.move(0, 0)
  await expect(lit).toHaveCount(0)
})
