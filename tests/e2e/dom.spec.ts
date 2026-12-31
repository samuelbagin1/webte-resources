import { expect, test, type Locator } from "./test"

import { alignScene, showResult, trackErrors } from "./helpers"

async function openResult(scene: Locator) {
  await expect(scene.locator('[data-sandbox-ready="true"]')).toBeAttached()
  await showResult(scene)
}

async function go(scene: Locator, step: number) {
  await scene.getByRole("button", { name: new RegExp(`^Krok ${step}:`) }).click()
  await expect(scene.locator('[data-sandbox-ready="true"]')).toBeAttached()
}

test("parser doplní tbody do skutočného náhľadu", async ({ page }) => {
  await page.goto("/katalog/#dom-scene")
  const parser = page.locator('[data-scene="dom"]').nth(1)
  await openResult(parser)
  await go(parser, 5)
  await expect(parser.frameLocator("iframe").locator("body")).toHaveCSS("font-family", /system-ui/)
  await expect(parser.frameLocator("iframe").locator("body > p")).toHaveCount(2)
  await expect(parser.frameLocator("iframe").locator("table > tbody > tr")).toHaveCount(1)
  await expect(parser.getByRole("button", { name: /<tbody>.*pridal parser/ })).toBeVisible()
})

test("navigátor nájde druhý odsek a zmeria skutočné odsadenie", async ({ page }) => {
  await page.goto("/katalog/#dom-scene")
  const examples = page.locator('[data-scene="dom"]')
  const navigator = examples.nth(2)
  await openResult(navigator)
  const frame = navigator.frameLocator("iframe")
  await expect(frame.locator("head script, head style")).toHaveCount(0)
  expect(await frame.locator("html").evaluate((root) => root.ownerDocument.doctype)).toBeNull()
  const controls = navigator.getByRole("region", { name: "Navigátor DOM" })
  expect(await controls.evaluate((node) => node.scrollHeight - node.clientHeight)).toBeLessThanOrEqual(1)
  for (const name of ["firstChild", "lastChild", "firstChild", "nextSibling", "firstChild"]) {
    await controls.getByRole("button", { name, exact: true }).click()
  }
  await expect(controls.getByText("Cieľ dosiahnutý. Kroky: 5", { exact: true })).toBeVisible()

  const indentation = examples.nth(3)
  await openResult(indentation)
  await go(indentation, 2)
  await indentation.getByRole("checkbox", { name: "HTML naformátované s odsadením" }).check()
  await expect(indentation.locator('[data-sandbox-ready="true"]')).toBeAttached()
  const expected = await indentation.frameLocator("iframe").locator("html").evaluate((root) => {
    const doc = root.ownerDocument
    const walker = doc.createTreeWalker(doc, NodeFilter.SHOW_TEXT)
    let count = 0
    while (walker.nextNode()) if (/^[\t\n\f\r ]+$/.test(walker.currentNode.nodeValue ?? "")) count++
    return count
  })
  expect(expected).toBeGreaterThan(0)
  await expect(indentation.getByText(`Textové uzly s bielymi znakmi: ${expected}`, { exact: true })).toBeVisible()
  await expect(indentation.getByLabel("Výsledné hodnoty")).toContainText("#text")
})

test("živá kolekcia rastie, statický zoznam ostane a pridané položky držia medzi krokmi", async ({ page }) => {
  const errors = trackErrors(page)
  await page.goto("/dom/hladanie/#krok-a-6")
  const scene = page.locator('[data-scene="dom"]')
  await openResult(scene)
  await go(scene, 6)
  const values = scene.getByLabel("Výsledné hodnoty")
  await expect(values.getByText("HTMLCollection(3)", { exact: true })).toBeVisible()
  const frame = scene.frameLocator("iframe")
  await frame.getByRole("button", { name: "Pridaj položku", exact: true }).click()
  await expect(values.getByText("HTMLCollection(4)", { exact: true })).toBeVisible()
  await expect(values.getByText("NodeList(3)", { exact: true })).toBeVisible()
  const rows = scene.getByRole("region", { name: "Čo sa zmenilo" })
  await expect(rows.getByText("staticke · dĺžka ostáva 3", { exact: true })).toBeVisible()
  await frame.getByRole("button", { name: "Pridaj položku", exact: true }).click()
  await expect(values.getByText("HTMLCollection(5)", { exact: true })).toBeVisible()
  const added = frame.getByText("Nová položka", { exact: true })
  await go(scene, 3)
  await expect(values.getByText("HTMLCollection(6)", { exact: true })).toBeVisible()
  await expect(added).toHaveCount(2)
  await expect(rows.locator("li")).toHaveCount(1)
  await go(scene, 6)
  await expect(values.getByText("HTMLCollection(5)", { exact: true })).toBeVisible()
  await expect(values.getByText("NodeList(3)", { exact: true })).toBeVisible()
  await frame.getByRole("button", { name: "Pridaj položku", exact: true }).click()
  await expect(added).toHaveCount(3)
  await scene.getByRole("button", { name: "Obnoviť krok", exact: true }).click()
  await expect(values.getByText("HTMLCollection(3)", { exact: true })).toBeVisible()
  await expect(added).toHaveCount(0)
  await expect(scene.getByRole("button", { name: "Obnoviť krok", exact: true })).toHaveCount(0)
  expect(errors).toEqual([])
})

test("pomalý náhľad ponúkne nový pokus a oneskorenú odpoveď použije", async ({ page }) => {
  let attempts = 0
  await page.exposeFunction("attempt", () => attempts++)
  // Prvá požiadavka posledného kroku sa stratí, odpoveď na druhú mešká dlhšie než limit hlášky.
  await page.addInitScript(() => {
    if (window === window.top) return
    window.addEventListener("message", async (event) => {
      if (event.data?.type !== "dom-render" || event.data.blocks?.length !== 6 || !event.isTrusted) return
      event.stopImmediatePropagation()
      if (await (window as unknown as { attempt: () => Promise<number> }).attempt() === 0) return
      setTimeout(() => window.dispatchEvent(new MessageEvent("message", { data: event.data, source: window.parent })), 4000)
    })
  })
  await page.goto("/dom/hladanie/")
  const scene = page.locator('[data-scene="dom"]')
  await openResult(scene)
  await scene.getByRole("button", { name: /^Krok 6:/ }).click()
  const notice = scene.getByText("Náhľad zatiaľ neodpovedá.", { exact: true })
  await expect(notice).toBeVisible()
  await scene.getByRole("button", { name: "Skúsiť znova" }).click()
  await expect(notice).toBeHidden()
  await expect(notice).toBeVisible()
  await expect(scene.getByLabel("Výsledné hodnoty")).toBeVisible()
  await expect(notice).toBeHidden()
})

test("HTML je na stránke od začiatku, prvý krok pridá iba JavaScript", async ({ page, isMobile }) => {
  test.skip(isMobile, "na mobile sú zdroje v záložkách")
  await page.goto("/dom/hladanie/")
  const scene = page.locator('[data-scene="dom"]')
  await openResult(scene)
  const added = (name: RegExp) => scene.getByRole("region", { name }).locator('[data-mark="new"]')
  await expect(added(/· JavaScript$/)).toHaveCount(2)
  await expect(added(/· HTML$/)).toHaveCount(0)
})

test("strom, zmeny a vysvetlenie sú pri typickom kroku v prvom pohľade", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop")
  await page.setViewportSize({ width: 1280, height: 800 })
  const demos = [
    { path: "hladanie", step: 6 },
  ]
  for (const { path, step } of demos) {
    await page.goto(`/dom/${path}/`)
    const scene = page.locator('[data-scene="dom"]').first()
    await openResult(scene)
    await go(scene, step)
    const panel = scene.getByRole("region", { name: "Výsledok", exact: true })
    await alignScene(panel)
    await expect(panel.locator("iframe")).toBeInViewport({ ratio: 0.99 })
    await expect(scene.getByRole("region", { name: "Nástroje ukážky", exact: true }).getByRole("region", { name: "Strom DOM", exact: true })).toBeInViewport({ ratio: 0.99 })
    await expect(scene.getByRole("region", { name: "Čo sa zmenilo", exact: true })).toBeInViewport({ ratio: 0.99 })
    await expect(scene.getByRole("region", { name: "Zmeny a vysvetlenie", exact: true }).locator("> p").last()).toBeInViewport({ ratio: 0.99 })
  }
})

test("HTML je vedľa JavaScriptu, pod nimi stránka a vpravo nástroje", async ({ page, isMobile }) => {
  await page.goto("/dom/udalosti/#krok-b-4")
  const scene = page.locator('[data-scene="dom"]').nth(1)
  await openResult(scene)
  const tools = scene.getByRole("region", { name: "Nástroje ukážky", exact: true })
  await expect(tools.getByRole("region", { name: "Cesta udalosti" })).toBeVisible()
  await expect(scene.locator("iframe")).toBeVisible()
  if (isMobile) {
    await scene.getByRole("tab", { name: "Kód", exact: true }).click()
    await expect(scene.getByRole("tab", { name: "HTML", exact: true })).toBeVisible()
    await expect(scene.getByRole("tab", { name: "JavaScript", exact: true })).toBeVisible()
    return
  }
  const box = async (name: RegExp) => (await scene.getByRole("region", { name }).boundingBox())!
  const [html, js, result, right] = [await box(/^Kód: .* · HTML$/), await box(/^Kód: .* · JavaScript$/), await box(/^Výsledok$/), (await tools.boundingBox())!]
  expect(html.y).toBe(js.y)
  expect(html.x + html.width).toBeLessThanOrEqual(js.x)
  expect(result.y).toBeGreaterThanOrEqual(js.y + js.height)
  expect(right.x).toBeGreaterThanOrEqual(js.x + js.width)
  // Dlhé riadky sa zalomia, kód sa neposúva do strany.
  for (const id of ["html", "js"]) {
    expect(await scene.locator(`[data-code-tab="${id}"]`).evaluate((node) => node.scrollWidth - node.clientWidth)).toBeLessThanOrEqual(1)
  }
  // Náhľad vypĺňa celú časť výsledku.
  expect((await scene.locator("iframe").boundingBox())!.height).toBeGreaterThan(result.height - 40)
})
