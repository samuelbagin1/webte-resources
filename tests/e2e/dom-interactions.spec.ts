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
  const scene = await open(page, "/katalog/#layer-stack", 5)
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
  const scene = await open(page, "/katalog/#dom-scene", 0)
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
  await expect(scene.getByText("Mimo stromu", { exact: true })).toBeVisible()
  await source.fill("document.body.appendChild(uzol);")
  await run.click()
  await expect(scene.frameLocator("iframe").locator("body > hr")).toHaveCount(1)
  await source.fill("uzol.remove();")
  await run.click()
  await expect(scene.frameLocator("iframe").locator("body > hr")).toHaveCount(0)
})

test("zoznam úloh sa dá ovládať a vlastné úlohy ostanú v ďalších krokoch", async ({ page }) => {
  const scene = await open(page, "/dom/tvorba/#krok-a-9", 0)
  const frame = scene.frameLocator("iframe")
  const tasks = frame.getByRole("listitem")
  await expect(tasks).toHaveText(["Upratať", "Nakúpiť", "Učiť sa DOM"])
  const text = frame.getByRole("textbox", { name: "Text úlohy" })
  await text.fill("Prvá moja")
  await frame.getByRole("button", { name: "Na začiatok" }).click()
  await text.fill("Posledná moja")
  await frame.getByRole("button", { name: "Na koniec" }).click()
  const changes = scene.getByRole("region", { name: "Čo sa zmenilo", exact: true })
  await expect(changes).toContainText("+ uzol <li>")
  // Zmeny do 50 ms od seba náhľad hlási naraz, preškrtnutie má byť samostatné.
  await page.waitForTimeout(150)
  await tasks.filter({ hasText: "Posledná moja" }).click()
  await expect(changes).toContainText("hotova")

  await scene.getByRole("button", { name: /^Krok 2:/ }).click()
  await ready(scene)
  await expect(tasks).toHaveText(["Prvá moja", "Upratať", "Nakúpiť", "Učiť sa DOM", "Posledná moja"])
  await scene.getByRole("button", { name: /^Krok 9:/ }).click()
  await ready(scene)
  await tasks.filter({ hasText: "Prvá moja" }).click()
  await frame.getByRole("button", { name: "Vymaž hotové" }).click()
  await expect(tasks).toHaveText(["Upratať", "Nakúpiť", "Učiť sa DOM"])
})

test("inertný vstup nevkladá aktívne uzly a text sa zobrazí doslova", async ({ page }) => {
  const requests: string[] = []
  page.on("request", (request) => { if (request.url().includes("/inert-preview-probe")) requests.push(request.url()) })
  const scene = await open(page, "/katalog/#dom-scene", 4)
  await scene.getByRole("button", { name: /^Krok 3:/ }).click()
  await ready(scene)
  const frame = scene.frameLocator("iframe")
  const input = frame.getByRole("textbox", { name: "Vstup používateľa" })
  const source = '<img src="/inert-preview-probe" onerror=""><link rel="stylesheet" href="/inert-preview-probe"><style>@import "/inert-preview-probe";</style><svg onload=""></svg><iframe srcdoc="<p>Vnorený obsah</p>"></iframe><script></script>'
  await input.fill(source)
  // Zmena vstupu sa prejaví v paneli zmien, stav obsluhy ostáva medzi výsledkami.
  await expect(scene.getByRole("region", { name: "Čo sa zmenilo" })).toContainText("+ uzol <img>")
  await expect(scene.getByRole("region", { name: "Nástroje ukážky", exact: true })).toContainText("Zachytená v inertnej šablóne")
  await expect(frame.locator("img, link, style, svg, iframe, script")).toHaveCount(0)
  await scene.getByRole("button", { name: /^Krok 4:/ }).click()
  await ready(scene)
  await input.fill(source)
  await expect(frame.locator("#vysledok")).toHaveText(source)
  await expect(frame.locator("img, link, style, svg, iframe, script")).toHaveCount(0)
  expect(requests).toEqual([])
})

test("stránka reaguje na klik, písanie a klávesy a karta ukáže poslednú udalosť", async ({ page }) => {
  const scene = await open(page, "/dom/udalosti/#krok-a-5", 0)
  const frame = scene.frameLocator("iframe")
  const card = scene.getByRole("region", { name: "Objekt udalosti" })
  await expect(card).toContainText("Zatiaľ žiadna udalosť")
  await frame.getByRole("button", { name: "Klikni" }).click()
  await expect(frame.locator("#pocet")).toHaveText("1")
  await expect(card).toContainText("<button#plus>")
  const name = frame.getByRole("textbox", { name: "Meno" })
  await name.pressSequentially("Eva7")
  await expect(name).toHaveValue("Eva")
  await expect(card).toContainText("key7")
  await name.press("Escape")
  await expect(name).toHaveValue("")
  await scene.getByRole("button", { name: /^Krok 6:/ }).click()
  await ready(scene)
  await frame.getByRole("button", { name: "Klikni" }).click()
  await expect(frame.locator("#vypis")).toHaveText("click na prvku plus")
  await expect(frame.locator("#pocet")).toHaveText("0")
})

test("nová úloha reaguje až po delegovaní na zoznam", async ({ page }) => {
  const scene = await open(page, "/dom/udalosti/#krok-c-2", 2)
  const tasks = scene.frameLocator("iframe").getByRole("listitem")
  await tasks.last().click()
  await tasks.first().click()
  await expect(tasks.first()).toHaveClass("hotova")
  await expect(tasks.last()).not.toHaveClass("hotova")
  await scene.getByRole("button", { name: /^Krok 3:/ }).click()
  await ready(scene)
  await scene.frameLocator("iframe").getByRole("button", { name: "Pridaj úlohu" }).click()
  await expect(tasks).toHaveCount(4)
  await tasks.last().click()
  await expect(tasks.last()).toHaveClass("hotova")
})

test("udalosť sa zastaví v cieli", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  const scene = await open(page, "/dom/udalosti/#krok-b-4", 1)
  const path = scene.getByRole("region", { name: "Cesta udalosti" })
  await expect(path.getByRole("listitem")).toHaveCount(4)
  await expect(path.locator("[data-event-pulse]")).toBeHidden()
  await expect(path.locator('[data-event-box="<div#vonkajsi>"] [data-event-box="<button#tlacidlo>"]')).toBeVisible()
  await scene.getByRole("button", { name: /^Krok 5:/ }).click()
  await ready(scene)
  await expect(path.getByRole("listitem")).toHaveCount(3)
  await scene.frameLocator("iframe").locator("#vnutorny").click({ position: { x: 5, y: 5 } })
  await expect(path.getByRole("listitem").filter({ hasText: /Bublanie.*<div#vonkajsi>/ })).toBeVisible()
})

test("poradie v katalógu sa dá usporiadať klávesnicou", async ({ page }) => {
  await page.goto("/katalog/")
  const quiz = page.getByRole("region", { name: "Kvíz o poradí udalosti", exact: true })
  const bubble = quiz.getByRole("button", { name: "Bublanie", exact: true })
  // Kláves pred hydratáciou sa stratí, preto sa opakuje, kým položka nie je uchopená.
  await expect(async () => {
    await bubble.focus()
    await page.keyboard.press("Space")
    await expect(bubble).toHaveAttribute("aria-pressed", "true", { timeout: 500 })
  }).toPass()
  await page.keyboard.press("End")
  await page.keyboard.press("Space")
  await quiz.getByRole("button", { name: "Skontroluj poradie", exact: true }).click()
  await expect(quiz.getByText("Správne.", { exact: true })).toBeVisible()
})

test("kompaktné výsledky pri 1280 × 800", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop")
  await page.setViewportSize({ width: 1280, height: 800 })
  const cases = [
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
