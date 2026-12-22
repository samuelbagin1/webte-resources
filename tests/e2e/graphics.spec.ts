import { expect, test, type Locator, type Page } from "@playwright/test"

import { expectNoAxeViolationsBothThemes, trackErrors } from "./helpers"

const DRAW = "/grafika/kreslime-na-canvas/"
const COMPARE = "/grafika/svg-vs-canvas/"

const scenes = (page: Page) => page.locator('[data-scene="canvas"]')
const changes = (scope: Locator) => scope.getByRole("region", { name: "Čo sa zmenilo" })
const stage = (scope: Locator) => scope.locator('[data-slot="canvas-stage"]')
const overflow = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)

/** Na mobile prepne na „Výsledok“; klik sa opakuje, kým stránka nie je hydratovaná. */
async function showResult(root: Locator) {
  if (root.page().viewportSize()!.width >= 768) return
  const tab = root.getByRole("tab", { name: "Výsledok", exact: true })
  await expect(async () => {
    await tab.click()
    await expect(tab).toHaveAttribute("aria-selected", "true", { timeout: 1000 })
  }).toPass()
}

/** Otvorí scénu `index` na kroku z hashu; nová stránka zaručí čítanie hashu. */
async function open(page: Page, url: string, hash: string, root: Locator) {
  await page.goto("about:blank")
  await page.goto(`${url}${hash}`)
  await showResult(root)
  // Hash sa číta až po hydratácii; otázka kroku sa zobrazí spolu s ním.
  const step = hash.split("-").at(-1)
  await expect(root.getByText(new RegExp(`^krok ${step}/`))).toBeVisible()
  const skip = root.getByRole("button", { name: "Preskočiť" })
  if (await skip.isVisible()) await skip.click()
  await expect(changes(root)).toBeVisible()
  return root
}

/** Farba pixela v súradniciach lekcie (300 × 200, resp. `width` × `height`). */
const pixel = (canvas: Locator, x: number, y: number, width = 300, height = 200) =>
  canvas.evaluate(
    (node, at) => {
      const el = node as HTMLCanvasElement
      const [r, g, b, a] = el
        .getContext("2d")!
        .getImageData(Math.round((at.x * el.width) / at.width), Math.round((at.y * el.height) / at.height), 1, 1).data
      return a === 0 ? "prázdny" : `${r},${g},${b}`
    },
    { x, y, width, height }
  )

const scenePixel = (root: Locator, x: number, y: number) => pixel(stage(root).locator("canvas"), x, y)
const GOLD = "255,215,0"
const BLACK = "0,0,0"

test("cesta: pixely sa menia až pri stroke a fill", async ({ page }) => {
  const errors = trackErrors(page)
  const root = await open(page, DRAW, "#krok-a-3", scenes(page).nth(0))
  await expect.poll(() => stage(root).locator("canvas").evaluate((c) => (c as HTMLCanvasElement).width)).toBeGreaterThan(0)
  expect(await scenePixel(root, 150, 85)).toBe("prázdny")
  await expect(stage(root).locator("[data-unpainted]")).toHaveCount(2)
  await expect(stage(root).locator("[data-pen]")).toHaveAttribute("data-pen", "(175, 100)")

  await open(page, DRAW, "#krok-a-5", root)
  await expect.poll(() => scenePixel(root, 150, 85)).toBe(GOLD)
  // Neuzavretú stranu `stroke` neobtiahol: tesne pod spodnou hranou nič nie je.
  expect(await scenePixel(root, 150, 102)).toBe("prázdny")

  await open(page, DRAW, "#krok-a-7", root)
  await expect(stage(root).locator("[data-protractor]")).toContainText("koniec π")
  expect(await scenePixel(root, 210, 175)).toBe("prázdny")
  await open(page, DRAW, "#krok-a-9", root)
  await expect.poll(() => scenePixel(root, 210, 175)).toBe(BLACK)
  await root.getByRole("button", { name: "true", exact: true }).click()
  await expect.poll(() => scenePixel(root, 210, 95)).toBe(BLACK)
  expect(await scenePixel(root, 210, 175)).toBe("prázdny")
  expect(errors).toEqual([])
})

test("gradient: klávesnica a ťahanie menia kód aj pixely", async ({ page }, info) => {
  const errors = trackErrors(page)
  const root = await open(page, DRAW, "#krok-b-5", scenes(page).nth(1))
  // Pod úchytmi nič nie je: úchyty sú mimo pixelov plátna.
  await expect.poll(() => scenePixel(root, 21, 30)).toMatch(/^25\d,2[01]\d,\d+$/)
  const p0 = root.getByRole("slider", { name: "Začiatok lineárneho prechodu: šípky menia x a y" })
  await p0.focus()
  await p0.press("ArrowRight")
  await expect(p0).toHaveAttribute("aria-valuetext", "x 25, y 55")
  await expect(page).toHaveURL(/#krok-b-5$/)
  await expect(changes(root).getByText("nakreslené: obdĺžnik (20, 20) 260 × 70, lineárny prechod", { exact: true })).toBeVisible()
  await root.getByRole("button", { name: "Obnoviť hodnoty" }).click()
  await expect(p0).toHaveAttribute("aria-valuetext", "x 20, y 55")

  if (info.project.name === "desktop") {
    const area = (await stage(root).boundingBox())!
    const from = (await p0.boundingBox())!
    await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2)
    await page.mouse.down()
    await page.mouse.move(area.x + area.width / 2, from.y + from.height / 2, { steps: 5 })
    await page.mouse.up()
    await expect.poll(async () => Number(await p0.getAttribute("aria-valuenow"))).toBeGreaterThan(120)
    // Naľavo od nového začiatku je farba prvej zarážky.
    await expect.poll(() => scenePixel(root, 30, 30)).toBe(GOLD)
  }
  expect(errors).toEqual([])
})

test("transformácie hýbu mriežkou a restore ju vráti", async ({ page }) => {
  const errors = trackErrors(page)
  const root = await open(page, DRAW, "#krok-c-6", scenes(page).nth(2))
  await expect(stage(root).locator('[data-grid="moved"]')).toHaveCount(1)
  expect(await scenePixel(root, 188, 163)).toBe("prázdny")
  await open(page, DRAW, "#krok-c-7", root)
  await expect.poll(() => scenePixel(root, 188, 163)).toBe(BLACK)
  expect(await scenePixel(root, 30, 15)).toBe("prázdny")
  await open(page, DRAW, "#krok-c-8", root)
  await expect.poll(() => scenePixel(root, 30, 15)).toBe(BLACK)
  await expect(stage(root).locator('[data-grid="moved"]')).toHaveCount(0)
  expect(errors).toEqual([])
})

test("opakované prekrokovanie, zmena veľkosti a témy bez chýb", async ({ page }) => {
  const errors = trackErrors(page)
  const root = await open(page, DRAW, "#krok-a-5", scenes(page).nth(0))
  const canvas = stage(root).locator("canvas")
  for (let round = 0; round < 3; round++) {
    for (let i = 0; i < 4; i++) await root.getByRole("button", { name: "Ďalší krok" }).click()
    for (let i = 0; i < 4; i++) await root.getByRole("button", { name: "Predchádzajúci krok" }).click()
  }
  await expect.poll(() => scenePixel(root, 150, 85)).toBe(GOLD)
  const ratio = () =>
    canvas.evaluate((c) => (c as HTMLCanvasElement).width / (c.clientWidth * window.devicePixelRatio))
  await expect.poll(async () => Math.abs((await ratio()) - 1)).toBeLessThan(0.01)
  await page.setViewportSize({ width: 360, height: 800 })
  await showResult(root)
  await expect.poll(async () => Math.abs((await ratio()) - 1)).toBeLessThan(0.01)
  await expect.poll(() => scenePixel(root, 150, 85)).toBe(GOLD)
  await page.emulateMedia({ colorScheme: "dark" })
  await expect(page.locator("html")).toHaveClass(/dark/)
  expect(await scenePixel(root, 150, 85)).toBe(GOLD)
  expect(await overflow(page)).toBeLessThanOrEqual(0)
  expect(errors).toEqual([])
})

test("displej s hustotou 2 má dvojnásobnú bitmapu", async ({ browser }, info) => {
  test.skip(info.project.name !== "desktop")
  const context = await browser.newContext({ deviceScaleFactor: 2 })
  const page = await context.newPage()
  await page.goto(`${DRAW}#krok-a-5`)
  const canvas = stage(scenes(page).nth(0)).locator("canvas")
  await expect
    .poll(() => canvas.evaluate((c) => Math.round((c as HTMLCanvasElement).width / c.clientWidth)))
    .toBe(2)
  await expect.poll(() => pixel(canvas, 150, 85)).toBe(GOLD)
  await context.close()
})

test("skopírovaný kód beží a nastavenie width vynuluje stav", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"])
  for (const [hash, index] of [["#krok-a-9", 0], ["#krok-b-8", 1], ["#krok-c-8", 2]] as const) {
    const root = scenes(page).nth(index)
    await page.goto("about:blank")
    await page.goto(`${DRAW}${hash}`)
    await root.getByRole("button", { name: "Kopírovať kód" }).click()
    const code = await page.evaluate(() => navigator.clipboard.readText())
    const state = await page.evaluate((source) => {
      const frame = document.body.appendChild(document.createElement("iframe"))
      const inner = frame.contentDocument!
      const canvas = inner.body.appendChild(inner.createElement("canvas"))
      new (frame.contentWindow as Window & typeof globalThis).Function(source)()
      const ctx = canvas.getContext("2d")!
      const painted = () => ctx.getImageData(0, 0, 300, 150).data.some((v) => v !== 0)
      const before = painted()
      ctx.translate(10, 10)
      ctx.fillStyle = "red"
      // Rovnaká hodnota stačí na vynulovanie.
      canvas.width = Number(canvas.width)
      const after = { painted: painted(), style: ctx.fillStyle, moved: ctx.getTransform().e }
      frame.remove()
      return { before, after }
    }, code)
    expect(state, hash).toEqual({ before: true, after: { painted: false, style: "#000000", moved: 0 } })
  }
})

test("ihrisko mení čísla v kóde a hneď prekreslí", async ({ page }) => {
  const errors = trackErrors(page)
  await page.goto(DRAW)
  const lab = page.locator('[data-slot="canvas-playground"]')
  await lab.scrollIntoViewIfNeeded()
  const canvas = lab.locator("canvas")
  await expect.poll(() => pixel(canvas, 150, 130)).toBe(GOLD)
  await lab.getByRole("slider", { name: "x", exact: true }).press("End")
  await expect(lab.getByText("ctx.moveTo(300, 100);").first()).toBeAttached()
  await expect.poll(() => pixel(canvas, 150, 130)).toBe("prázdny")
  expect(await overflow(page)).toBeLessThanOrEqual(0)
  expect(errors).toEqual([])
})

const compare = (page: Page) => page.locator('[data-scene="model"]')
const surface = (root: Locator) => root.locator('[data-slot="svg-canvas"]')

test("SVG a canvas: posun, klik, DOM a zoom", async ({ page }) => {
  const errors = trackErrors(page)
  const root = await open(page, COMPARE, "#krok-a-1", compare(page))
  const canvas = surface(root).locator("canvas")
  const circles = surface(root).locator("svg circle")
  await expect.poll(() => pixel(canvas, 60, 60, 200, 120)).toBe(BLACK)

  await open(page, COMPARE, "#krok-a-2", root)
  await expect(circles).toHaveAttribute("cx", "140")
  await expect.poll(() => pixel(canvas, 140, 60, 200, 120)).toBe(BLACK)
  expect(await pixel(canvas, 60, 60, 200, 120)).toBe("prázdny")

  await open(page, COMPARE, "#krok-a-3", root)
  const log = surface(root).locator('[data-slot="click-log"]')
  await circles.click()
  await expect(log).toHaveText("SVG: circle")
  await canvas.click({ position: { x: 141, y: 61 } })
  await expect(log).toContainText("canvas: kruh")
  await root.getByRole("button", { name: "Klikni na (140, 60)", exact: true }).click()
  await expect(log).toHaveText("SVG: circle · canvas: kruh")
  await root.getByRole("button", { name: "Klikni na (20, 20)", exact: true }).click()
  await expect(log).toHaveText("(20, 20): bez výpisu")

  await open(page, COMPARE, "#krok-a-4", root)
  await expect(circles).toHaveCount(2)
  await expect(surface(root).locator('[data-slot="dom-view"]')).toHaveText(
    "DOM: svg → circle cx=140, circle cx=50 · canvas → 0 prvkov"
  )

  await open(page, COMPARE, "#krok-a-5", root)
  await expect(canvas).toHaveCSS("image-rendering", "pixelated")
  await expect.poll(async () => Math.round((await canvas.boundingBox())!.width)).toBe(800)
  await root.getByRole("button", { name: "Klikni na (140, 60)", exact: true }).click()
  await expect(log).toHaveText("SVG: circle · canvas: kruh")
  expect(await overflow(page)).toBeLessThanOrEqual(0)
  expect(errors).toEqual([])
})

test("meranie spustí používateľ, dá sa zastaviť a skončí pri odchode", async ({ page }) => {
  const errors = trackErrors(page)
  await page.goto(COMPARE)
  const bench = page.locator('[data-slot="points-benchmark"]')
  const results = bench.getByRole("list", { name: "Namerané hodnoty" }).getByRole("listitem")
  await bench.scrollIntoViewIfNeeded()
  await expect(bench.locator("circle, canvas")).toHaveCount(0)
  const start = bench.getByRole("button", { name: "Spustiť meranie", exact: true })
  await expect(async () => {
    await bench.getByRole("button", { name: /^1\s000$/ }).click()
    // Znak `✓` je skrytý pre čítače; výber nesie `aria-pressed`.
    await expect(bench.getByRole("button", { name: /^1\s000$/, pressed: true })).toBeVisible({ timeout: 1000 })
  }).toPass()

  // Štart aj zastavenie v stránke: na pomalom stroji by klik zvonka prišiel až po konci behu SVG.
  const circles = await bench.evaluate(async (root) => {
    const press = (text: string) =>
      [...root.querySelectorAll("button")].find((b) => b.textContent === text)!.click()
    const frame = () => new Promise((resolve) => requestAnimationFrame(resolve))
    press("Spustiť meranie")
    while (!root.querySelector("svg circle")) await frame()
    const count = root.querySelectorAll("svg circle").length
    press("Zastaviť")
    return count
  })
  expect(circles).toBe(1000)
  await expect(bench.locator("circle, canvas")).toHaveCount(0)
  await expect(results).toHaveCount(0)

  await start.click()
  await expect(results).toHaveCount(2, { timeout: 20_000 })
  await expect(results.first()).toContainText(/SVG, 1\s000 bodov: \d+ FPS/)
  await expect(results.last()).toContainText(/canvas, 1\s000 bodov: \d+ FPS/)
  await expect(bench.locator("circle, canvas")).toHaveCount(0)

  await start.click()
  await page.locator('a[href$="/grafika/kreslime-na-canvas/"]').filter({ visible: true }).first().click()
  await expect(page).toHaveURL(/kreslime-na-canvas\/$/)
  await expect(page.locator('[data-slot="points-benchmark"]')).toHaveCount(0)
  expect(errors).toEqual([])
})

test("axe v oboch režimoch s úchytmi a klikmi", async ({ page }) => {
  await open(page, DRAW, "#krok-b-7", scenes(page).nth(1))
  await expectNoAxeViolationsBothThemes(page)
  await open(page, COMPARE, "#krok-a-3", compare(page))
  await expectNoAxeViolationsBothThemes(page)
})

test("každý krok sa zmestí do 1280 × 800 s rezervou", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop")
  test.setTimeout(180_000)
  await page.setViewportSize({ width: 1280, height: 800 })
  const cases = [
    { url: DRAW, id: "a", steps: 9, root: () => scenes(page).nth(0), visual: '[data-slot="canvas-stage"]' },
    { url: DRAW, id: "b", steps: 8, root: () => scenes(page).nth(1), visual: '[data-slot="canvas-stage"]' },
    { url: DRAW, id: "c", steps: 8, root: () => scenes(page).nth(2), visual: '[data-slot="canvas-stage"]' },
    { url: COMPARE, id: "a", steps: 5, root: () => compare(page), visual: '[data-slot="svg-canvas"]' },
  ]
  const spare: string[] = []
  for (const item of cases) {
    for (let step = 1; step <= item.steps; step++) {
      const root = await open(page, item.url, `#krok-${item.id}-${step}`, item.root())
      const panel = root.getByRole("region", { name: "Výsledok", exact: true })
      await panel.evaluate((node) => {
        node.scrollTop = 0
        node.scrollIntoView({ block: "center" })
      })
      const explain = changes(panel).locator("xpath=following-sibling::p[1]")
      await expect(explain).toBeVisible()
      await expect(panel.locator(item.visual)).toBeInViewport({ ratio: 0.99 })
      const room =
        (await panel.boundingBox())!.y + (await panel.boundingBox())!.height -
        ((await explain.boundingBox())!.y + (await explain.boundingBox())!.height)
      spare.push(`${item.url}${item.id}-${step}: ${Math.round(room)}`)
    }
  }
  console.log(spare.join("\n"))
  expect(spare.filter((line) => Number(line.split(": ")[1]) < 16)).toEqual([])
})
