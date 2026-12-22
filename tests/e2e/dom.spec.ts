import { expect, test, type Locator } from "@playwright/test"

import { showResult, trackErrors } from "./helpers"

async function openResult(scene: Locator) {
  await expect(scene.locator('[data-sandbox-ready="true"]')).toBeAttached()
  await showResult(scene)
}

async function go(scene: Locator, step: number) {
  await scene.getByRole("button", { name: new RegExp(`^Krok ${step}:`) }).click()
  const skip = scene.getByRole("button", { name: "Preskočiť", exact: true })
  if (await skip.isVisible()) await skip.click()
  await expect(scene.locator('[data-sandbox-ready="true"]')).toBeAttached()
}

test("parser doplní kostru a tbody do skutočného náhľadu", async ({ page }) => {
  await page.goto("/dom/co-je-dom/")
  const examples = page.locator('[data-scene="dom"]')
  const parser = examples.nth(0)
  await openResult(parser)
  await go(parser, 5)
  await expect(parser.frameLocator("iframe").locator("body")).toHaveCSS("font-family", /system-ui/)
  await expect(parser.frameLocator("iframe").locator("body > p")).toHaveCount(2)
  await expect(parser.frameLocator("iframe").locator("table > tbody > tr")).toHaveCount(1)
  await expect(parser.getByRole("button", { name: /<tbody>.*pridal parser/ })).toBeVisible()

  const implied = examples.nth(1)
  await openResult(implied)
  await go(implied, 3)
  await expect(implied.getByRole("button", { name: /<!-- poznámka -->.*komentár/ })).toBeVisible()
  await expect(implied.getByRole("button", { name: /<body>.*pridal parser/ })).toBeVisible()
})

test("zmena poradia formulárov zmení iba výsledok indexovaného výrazu", async ({ page }) => {
  await page.goto("/dom/co-je-dom/#krok-c-2")
  const scene = page.locator('[data-scene="dom"]').nth(2)
  await openResult(scene)
  await go(scene, 2)
  const frame = scene.frameLocator("iframe")
  await frame.getByRole("button", { name: "Prehoď poradie formulárov", exact: true }).click()
  await expect(scene.getByLabel("Výsledné hodnoty")).toContainText("<input#hladanie>")
  await expect(scene.getByLabel("Výsledné hodnoty")).toContainText("<input#email>")
})

test("navigátor nájde druhý odsek a zmeria skutočné odsadenie", async ({ page }) => {
  await page.goto("/dom/navigacia/")
  await expect(page.getByRole("table", { name: "Hodnoty nodeType" })).toHaveCount(1)
  const examples = page.locator('[data-scene="dom"]')
  const navigator = examples.nth(0)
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

  const indentation = examples.nth(1)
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

test("živá kolekcia rastie, statický zoznam ostane a výnimka je výsledkom", async ({ page }) => {
  const errors = trackErrors(page)
  await page.goto("/dom/hladanie/#krok-a-6")
  const scene = page.locator('[data-scene="dom"]')
  await openResult(scene)
  await go(scene, 6)
  const values = scene.getByLabel("Výsledné hodnoty")
  await expect(values.getByText("HTMLCollection(4)", { exact: true })).toBeVisible()
  const frame = scene.frameLocator("iframe")
  await frame.getByRole("button", { name: "Pridaj položku", exact: true }).click()
  await expect(values.getByText("HTMLCollection(5)", { exact: true })).toBeVisible()
  await expect(values.getByText("NodeList(4)", { exact: true })).toBeVisible()
  const rows = scene.getByRole("region", { name: "Čo sa zmenilo" })
  await expect(rows.locator("li").filter({ hasText: "NodeList" })).toHaveText(/4.*4/)
  await go(scene, 7)
  await expect(scene.getByRole("region", { name: "Konzola" })).toContainText(/TypeError.*null/)
  await go(scene, 6)
  await expect(values.getByText("HTMLCollection(4)", { exact: true })).toBeVisible()
  expect(errors).toEqual([])
})

test("strom, zmeny a vysvetlenie sú pri typickom kroku v prvom pohľade", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop")
  await page.setViewportSize({ width: 1280, height: 800 })
  const demos = [
    { path: "co-je-dom", step: 5, target: /<tbody>.*pridal parser/ },
    { path: "navigacia", step: 5, target: /<b>.*aktuálny uzol/ },
    { path: "hladanie", step: 7 },
  ]
  for (const { path, step, target } of demos) {
    await page.goto(`/dom/${path}/`)
    const scene = page.locator('[data-scene="dom"]').first()
    await openResult(scene)
    await go(scene, step)
    const panel = scene.getByRole("region", { name: "Výsledok", exact: true })
    await panel.evaluate((node) => {
      node.scrollTop = 0
      node.scrollIntoView({ block: "center" })
    })
    await expect(panel.locator("iframe")).toBeInViewport({ ratio: 0.99 })
    await expect(panel.getByRole("region", { name: "Strom DOM", exact: true })).toBeInViewport({ ratio: 0.99 })
    await expect(panel.getByRole("region", { name: "Čo sa zmenilo", exact: true })).toBeInViewport({ ratio: 0.99 })
    await expect(panel.locator("[data-dom-reading] > p").last()).toBeInViewport({ ratio: 0.99 })
    if (target) await expect(panel.getByRole("button", { name: target })).toBeInViewport({ ratio: 0.9 })
  }
})
