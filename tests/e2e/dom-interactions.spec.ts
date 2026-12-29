import { expect, test, type Locator, type Page } from "./test"

import { alignScene, showResult } from "./helpers"

async function ready(scene: Locator) {
  await expect(scene.locator('[data-sandbox-ready="true"]')).toBeAttached()
}

async function open(page: Page, path: string, sceneIndex: number) {
  await page.goto(path)
  const scene = page.locator('[data-scene="dom"]').nth(sceneIndex)
  await ready(scene)
  await showResult(scene)
  return scene
}

test("prvok a text ukážu natívne vrstvy rozhraní", async ({ page }) => {
  const scene = await open(page, "/dom/navigacia/#krok-c-1", 2)
  const layers = scene.getByRole("region", { name: "Vrstvy rozhraní" })
  const html = layers.getByRole("listitem").filter({ has: page.getByText("HTMLElement", { exact: true }) })
  const button = layers.getByRole("listitem").filter({ has: page.getByText("HTMLButtonElement", { exact: true }) })
  await expect(html.getByText("click()", { exact: true })).toBeVisible()
  await expect(button.getByText("disabled", { exact: true })).toBeVisible()
  await scene.getByRole("button", { name: /^Krok 2:/ }).click()
  await ready(scene)
  await expect(layers.getByText("CharacterData", { exact: true })).toBeVisible()
  await expect(layers.getByText("HTMLElement", { exact: true })).toHaveCount(0)
})

test("mini konzola odmietne cyklus a vykoná povolené operácie v iframe", async ({ page }) => {
  const scene = await open(page, "/dom/tvorba/", 0)
  await expect(scene.locator("iframe")).toHaveAttribute("sandbox", "allow-scripts")
  const terminal = scene.getByRole("region", { name: "Mini konzola" })
  const source = terminal.getByRole("textbox", { name: "Jeden príkaz DOM", exact: true })
  const run = terminal.getByRole("button", { name: "Spusti", exact: true })
  const status = terminal.getByRole("status")
  await source.fill("while (true) {}")
  await run.click()
  await expect(status).toHaveText("Použi jeden z podporovaných príkazov uvedených pri konzole.")
  await source.fill('const uzol = document.createElement("hr");')
  await run.click()
  const detached = scene.getByText("Mimo stromu", { exact: true })
  await expect(detached).toBeVisible()
  await source.fill("document.body.appendChild(uzol);")
  await run.click()
  await expect(scene.frameLocator("iframe").locator("body > hr")).toHaveCount(1)
  await source.fill("uzol.remove();")
  await run.click()
  await expect(scene.frameLocator("iframe").locator("body > hr")).toHaveCount(0)
})

test("inertný vstup nevkladá aktívne uzly a text sa zobrazí doslova", async ({ page }) => {
  const requests: string[] = []
  page.on("request", (request) => { if (request.url().includes("/inert-preview-probe")) requests.push(request.url()) })
  const scene = await open(page, "/dom/tvorba/#krok-c-3", 2)
  const frame = scene.frameLocator("iframe")
  const input = frame.getByRole("textbox", { name: "Vstup používateľa" })
  const source = '<img src="/inert-preview-probe" onerror=""><link rel="stylesheet" href="/inert-preview-probe"><style>@import "/inert-preview-probe";</style><svg onload=""></svg><iframe srcdoc="<p>Vnorený obsah</p>"></iframe><script></script>'
  await input.fill(source)
  await expect(scene.getByRole("region", { name: "Čo sa zmenilo" })).toContainText("Zachytená v inertnej šablóne")
  await expect(frame.locator("img, link, style, svg, iframe, script")).toHaveCount(0)
  await scene.getByRole("button", { name: /^Krok 4:/ }).click()
  await ready(scene)
  await input.fill(source)
  await expect(frame.locator("#vysledok")).toHaveText(source)
  await expect(frame.locator("img, link, style, svg, iframe, script")).toHaveCount(0)
  expect(requests).toEqual([])
})

test("udalosti sa zastavia v cieli, delegovanie pokryje novú položku a kvíz funguje s klávesnicou", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  const scene = await open(page, "/dom/udalosti/#krok-b-4", 1)
  const path = scene.getByRole("region", { name: "Cesta udalosti" })
  const frame = scene.frameLocator("iframe")
  await expect(path.getByRole("listitem")).toHaveCount(2)
  await expect(path.locator("[data-event-pulse]")).toBeHidden()
  await expect(path.locator('[data-event-box="window"] [data-event-box="<button>"]')).toBeVisible()
  await frame.getByRole("checkbox", { name: "stopPropagation()", exact: true }).uncheck()
  await expect(path.getByRole("listitem")).toHaveCount(4)
  await scene.getByRole("button", { name: /^Krok 6:/ }).click()
  await ready(scene)
  await frame.getByRole("button", { name: "Pridaj položku", exact: true }).click()
  await frame.getByRole("button", { name: "Položka 3", exact: true }).click()
  const changed = scene.getByRole("region", { name: "Čo sa zmenilo" })
  await expect(changed.getByText("Položka 3", { exact: true })).toBeVisible()
  await expect(path.getByRole("listitem").filter({ hasText: /Bublanie.*<ul>/ })).toBeVisible()

  const quiz = page.getByRole("region", { name: "Kvíz o poradí udalosti", exact: true })
  const bubble = quiz.getByRole("button", { name: "Bublanie na predkovi", exact: true })
  await bubble.focus()
  await page.keyboard.press("Space")
  await page.keyboard.press("End")
  await page.keyboard.press("Space")
  await quiz.getByRole("button", { name: "Skontroluj poradie", exact: true }).click()
  await expect(quiz.getByText("Správne.", { exact: true })).toBeVisible()
})

test("kompaktné výsledky pri 1280 × 800", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop")
  await page.setViewportSize({ width: 1280, height: 800 })
  const cases = [
    ["/dom/navigacia/#krok-c-2", 2, "Vrstvy rozhraní"],
    ["/dom/tvorba/#krok-a-4", 0, "Strom DOM"],
    ["/dom/udalosti/#krok-b-3", 1, "Cesta udalosti"],
  ] as const
  for (const [url, index, visual] of cases) {
    const scene = await open(page, url, index)
    const panel = scene.getByRole("region", { name: "Výsledok", exact: true })
    await alignScene(panel)
    await expect(panel.locator("iframe")).toBeInViewport({ ratio: 0.99 })
    await expect(scene.getByRole("region", { name: "Nástroje ukážky", exact: true }).getByRole("region", { name: visual, exact: true })).toBeInViewport({ ratio: 0.99 })
    await expect(scene.getByRole("region", { name: "Čo sa zmenilo", exact: true })).toBeInViewport({ ratio: 0.99 })
    await expect(scene.getByRole("region", { name: "Zmeny a vysvetlenie", exact: true }).locator("> p").last()).toBeInViewport({ ratio: 0.99 })
  }
})

test("iframe CSS naďalej blokuje fragmentové odkazy a iframe HTML zachová select", async ({ page }) => {
  await page.goto("/css/selektory/")
  const scene = page.locator('[data-slot="step-player"]').nth(1)
  await ready(scene)
  await showResult(scene)
  const frame = scene.frameLocator("iframe")
  const link = frame.getByRole("link", { name: "odkazom", exact: true })
  const before = await link.evaluate((node) => node.ownerDocument.URL)
  await link.click()
  expect(await link.evaluate((node) => node.ownerDocument.URL)).toBe(before)

  await page.goto("/html/atlas-tagov/")
  const atlas = page.locator('[data-slot="tag-atlas"]')
  await atlas.getByRole("searchbox").fill("<select>")
  await atlas.getByRole("button", { name: "Detail prvku select", exact: true }).click()
  const demo = page.getByRole("dialog").frameLocator("iframe")
  const language = demo.getByRole("combobox", { name: "Jazyk", exact: true })
  await language.selectOption("CSS")
  await expect(language).toHaveValue("CSS")
})

test("Enter neobnoví náhľad a runtime zruší udalosť submit", async ({ page }) => {
  const scene = await open(page, "/dom/tvorba/", 0)
  const frame = scene.frameLocator("iframe")
  // Žiadna lekcia formulár nemá, preto ho test vloží do dokumentu ukážky.
  await frame.locator("body").evaluate((body) => {
    const form = body.ownerDocument.createElement("form")
    const field = body.ownerDocument.createElement("input")
    field.setAttribute("aria-label", "Hľadaný text")
    form.append(field)
    body.append(form)
  })
  const input = frame.getByRole("textbox", { name: "Hľadaný text", exact: true })
  await input.fill("DOM")
  await input.press("Enter")
  await expect(input).toHaveValue("DOM")
  const accepted = await input.evaluate((node) =>
    node.closest("form")!.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true })))
  expect(accepted).toBe(false)
})
