import { expect, test } from "./test"

import { expectNoAxeViolationsBothThemes, showResult, waitSandboxReady } from "./helpers"

test("CSS ukážka má dva stĺpce a prepínač interného a externého CSS", async ({ page, isMobile }) => {
  await page.goto("/css/anatomia/")
  await waitSandboxReady(page)
  const scene = page.locator('[data-step-scene="a"]')
  const block = (name: string) => scene.getByRole("region", { name: `Kód ${name}:` })
  const inside = block("HTML s CSS")
  const tailwind = block("HTML s Tailwindom")
  await expect(inside).toContainText("<style>")
  await expect(tailwind).toContainText("text-[blue]")
  if (!isMobile) {
    const [left, right] = [await inside.boundingBox(), await tailwind.boundingBox()]
    expect(right!.x).toBeGreaterThanOrEqual(left!.x + left!.width - 1)
    expect(Math.abs(right!.y - left!.y)).toBeLessThan(2)
  }

  const external = scene.getByRole("button", { name: "Externý" })
  await external.click()
  await expect(external).toBeFocused()
  await expect(inside).toHaveCount(0)
  const css = block("styly.css")
  const html = block("index.html")
  await expect(css).toContainText("color: blue;")
  await expect(css).not.toContainText("<style>")
  await expect(html).toContainText('href="styly.css"')
  const [top, bottom] = [await css.boundingBox(), await html.boundingBox()]
  expect(bottom!.y).toBeGreaterThanOrEqual(top!.y + top!.height - 1)
  await expectNoAxeViolationsBothThemes(page)
})

test("riadok v oboch stĺpcoch zvýrazní prvok v náhľade", async ({ page, isMobile }) => {
  test.skip(isMobile, "na mobile nie je kód a náhľad naraz")
  await page.goto("/css/anatomia/")
  await waitSandboxReady(page)
  const scene = page.locator('[data-step-scene="a"]')
  await showResult(scene)
  const lit = scene.frameLocator("iframe").locator('[data-sbx-hl="hover"]')
  const cases = [["HTML s CSS", "color: blue;", 3], ["HTML s CSS", "<h1>", 1], ["HTML s Tailwindom", "<h1", 1]] as const
  for (const [name, text, count] of cases) {
    const line = scene.getByRole("region", { name: `Kód ${name}:` }).locator("[data-line]", { hasText: text }).first()
    await expect(async () => {
      await page.mouse.move(0, 0)
      await line.hover()
      await expect(lit).toHaveCount(count, { timeout: 500 })
    }).toPass()
  }
})

test("ihrisko má HTML pod CSS a ovládač pridá chýbajúcu vlastnosť", async ({ page }) => {
  await page.goto("/css/anatomia/")
  await waitSandboxReady(page)
  const lab = page.locator('[data-slot="playground"]')
  const css = lab.getByRole("region", { name: "Kód CSS:" })
  const html = lab.getByRole("region", { name: "Kód HTML:" })
  await expect(html).toContainText("<h1>Nadpis stránky</h1>")
  const [top, bottom] = [await css.boundingBox(), await html.boundingBox()]
  expect(bottom!.y).toBeGreaterThanOrEqual(top!.y + top!.height - 1)

  // Na mobile je kód po prepnutí na „Výsledok“ skrytý, preto sa číta podľa atribútu, nie roly.
  const rules = lab.locator('[data-code-tab="css"]')
  await expect(rules).not.toContainText("font-style")
  await showResult(lab)
  const italic = lab.getByRole("button", { name: "italic" })
  await expect(async () => {
    await italic.click()
    await expect(rules).toContainText("font-style: italic;", { timeout: 500 })
  }).toPass()
  await expect(lab.frameLocator("iframe").locator("p").first()).toHaveCSS("font-style", "italic")
  await expect(lab.getByRole("region", { name: "Čo zmenili tvoje úpravy" })).toContainText("štýl písma")
  await expectNoAxeViolationsBothThemes(page)
})

test("strom zhôd je vedľa náhľadu a oba sú vidno naraz", async ({ page, isMobile }) => {
  test.skip(isMobile, "na mobile je strom pod náhľadom")
  await page.goto("/css/selektory/#krok-a-5")
  await waitSandboxReady(page)
  const scene = page.locator('[data-step-scene="a"]')
  const count = scene.getByText("3 zhody", { exact: true })
  await expect(count).toBeVisible()
  const [preview, lens] = [await scene.locator("iframe").boundingBox(), await count.boundingBox()]
  expect(lens!.x).toBeGreaterThan(preview!.x + preview!.width)
  expect(lens!.y).toBeLessThan(preview!.y + preview!.height)
})

test("ukážka bez Tailwindu má jeden stĺpec a karty pravidiel vedľa náhľadu", async ({ page, isMobile }) => {
  await page.goto("/css/specificita/#krok-a-5")
  await waitSandboxReady(page)
  const scene = page.locator('[data-step-scene="a"]')
  await expect(scene.locator('[data-code-tab="html"]')).toContainText('style="color: green"')
  await expect(scene.locator('[data-code-tab="tailwind"]')).toHaveCount(0)
  await showResult(scene)
  const winner = scene.locator("li[data-winner]")
  await expect(winner).toContainText("v HTML")
  // Inline štýl nemá selektor, teda ani skóre.
  await expect(winner.locator("dl")).toHaveCount(0)
  if (isMobile) return
  const [preview, card] = [await scene.locator("iframe").boundingBox(), await winner.boundingBox()]
  expect(card!.x).toBeGreaterThan(preview!.x + preview!.width)
})

test("vygenerované CSS označí víťaza a výsledok mu zodpovedá", async ({ page }) => {
  await page.goto("/katalog/")
  const demo = page.locator('[data-slot="generated-css"]')
  await demo.scrollIntoViewIfNeeded()
  const css = demo.getByRole("region", { name: "Vygenerované CSS" })
  await expect(css).toContainText(/\.text-blue-700 \{[\s\S]*\.text-red-700 \{/)
  // Komentár a pravidlo pre každého z dvoch víťazov.
  await expect(css.locator("[data-marked]")).toHaveCount(4)
  await expect(css).toContainText("!important")
  const colors = await demo
    .frameLocator("iframe")
    .locator("p")
    .evaluateAll((all) => all.map((p) => getComputedStyle(p).color))
  expect(colors).toHaveLength(3)
  expect(colors[0]).toBe(colors[1])
  expect(colors[2]).not.toBe(colors[0])
})

test("strom pri dedení ukáže šípky od rodiča", async ({ page }) => {
  await page.goto("/css/specificita/#krok-c-1")
  await waitSandboxReady(page)
  const scene = page.locator('[data-step-scene="c"]')
  await showResult(scene)
  // Dedí každý potomok main okrem odkazu.
  await expect(scene.locator("[data-arrow]")).toHaveCount(7)
  await expect(scene.getByRole("list", { name: "Strom prvkov" })).toContainText("(hodnota od aside)")
})

test("ihrisko s ovládačmi mení CSS aj Tailwind a náhľad ostáva pri nich", async ({ page, isMobile }) => {
  await page.goto("/css/box-model/")
  await waitSandboxReady(page)
  const lab = page.getByRole("region", { name: "Box model", exact: true }).and(page.locator('[data-slot="playground"]'))
  await lab.scrollIntoViewIfNeeded()
  await showResult(lab)
  const code = (tab: string) => lab.locator(`[data-code-tab="${tab}"]`)
  await expect(async () => {
    await lab.getByRole("button", { name: "border-box" }).click()
    await expect(code("html")).toContainText("box-sizing: border-box;", { timeout: 500 })
  }).toPass()
  await expect(code("tailwind")).toContainText("box-border")
  await expect(code("tailwind")).not.toContainText("box-content")
  await expect(lab.frameLocator("iframe").locator(".karta")).toHaveCSS("box-sizing", "border-box")
  if (!isMobile) {
    const controls = (await lab.getByRole("region", { name: "Ovládače vlastností" }).boundingBox())!
    const preview = (await lab.locator("iframe").boundingBox())!
    expect(preview.y).toBeGreaterThanOrEqual(controls.y + controls.height - 1)
  }
  await expectNoAxeViolationsBothThemes(page)
})
