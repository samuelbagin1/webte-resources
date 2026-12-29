import { expect, test, type Locator, type Page } from "./test"

import { alignScene, expectNoAxeViolationsBothThemes, trackErrors } from "./helpers"

const LOOP = "/javascript/event-loop/"
const PROMISE = "/javascript/promise-async/"

const scenes = (page: Page) => page.locator('[data-scene="trace"]')
const overflow = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
const changes = (scope: Locator) => scope.getByRole("region", { name: "Čo sa zmenilo" })

/** Na mobile počká na záložky (vzniknú po hydratácii) a otvorí „Výsledok“. */
async function showResult(scene: Locator) {
  if (scene.page().viewportSize()!.width >= 768) return
  const tab = scene.getByRole("tab", { name: "Výsledok", exact: true })
  await tab.click()
  await expect(tab).toHaveAttribute("aria-selected", "true")
}

async function open(page: Page, url: string, index = 0) {
  await page.goto(url)
  const scene = scenes(page).nth(index)
  await showResult(scene)
  return scene
}

async function walk(page: Page, scene: Locator) {
  const count = await scene.getByRole("button", { name: /^Krok \d+:/ }).count()
  expect(count).toBeGreaterThanOrEqual(4)
  for (let i = 0; i < count; i++) {
    await expect(changes(scene).locator("li").first()).toBeVisible()
    expect(await overflow(page)).toBeLessThanOrEqual(0)
    if (i < count - 1) await scene.getByRole("button", { name: "Ďalší krok" }).click()
  }
}

test.describe("event loop", () => {
  test("oba úryvky sa dajú prekrokovať a callback mení pruh", async ({ page }) => {
    const errors = trackErrors(page)
    await page.goto(LOOP)
    const tabs = page.getByRole("tablist", { name: "Úryvok: Poradie vykonania" }).getByRole("tab")
    await expect(tabs).toHaveCount(2)
    for (let i = 0; i < 2; i++) {
      await tabs.nth(i).click()
      await expect(tabs.nth(i)).toHaveAttribute("aria-selected", "true")
      const scene = scenes(page).first()
      await showResult(scene)
      await walk(page, scene)
    }
    await expectNoAxeViolationsBothThemes(page)
    expect(errors).toEqual([])
  })

  test("microtask sa presunie na stack pred taskom", async ({ page }) => {
    const scene = await open(page, `${LOOP}#krok-a-microtask-7`)
    const board = scene.getByRole("region", { name: "Model event loopu" })
    await expect(board.locator('[data-lane="stack"] [data-flip="cb-c"]')).toHaveAttribute("data-mark", "→")
    await expect(board.locator('[data-lane="task"] [data-flip="cb-b"]')).toBeVisible()
    await expect(changes(scene).getByText("callback C: Microtask Queue → Call Stack", { exact: true })).toBeVisible()
  })

  test("tabuľka porovná všetky tri spôsoby a riadky ostanú", async ({ page }) => {
    const errors = trackErrors(page)
    await page.goto(LOOP)
    const demo = page.getByRole("region", { name: "Prečo stránka zamrzne", exact: true })
    await demo.scrollIntoViewIfNeeded()
    const cell = (mode: string, index: number) => demo.locator(`[data-result="${mode}"] td`).nth(index)
    for (const [mode, name] of [["block", "Naraz"], ["chunks", "Po kúskoch"], ["worker", "Web Worker"]]) {
      await demo.getByRole("button", { name, exact: true }).click()
      await demo.getByRole("button", { name: "Spusti výpočet", exact: true }).click()
      // Počas bloku stránka neodpovedá, preto sa čaká až na výsledok tohto behu.
      await expect(cell(mode, 2)).toHaveText(/^\d+ ms$/, { timeout: 30_000 })
      await expect(demo.getByRole("status")).toHaveText("Výpočet skončil.")
    }
    expect(parseInt(await cell("block", 0).innerText())).toBeGreaterThanOrEqual(1900)
    await expect(cell("block", 1)).toHaveText("bez kliku")
    await demo.getByRole("button", { name: "Klikni sem" }).click()
    await expect(demo.getByText("Kliky počas výpočtu: 0", { exact: true })).toBeVisible()
    await expect(demo.getByRole("region", { name: "Kód: worker.js" })).toContainText("postMessage")
    expect(await overflow(page)).toBeLessThanOrEqual(0)
    expect(errors).toEqual([])
  })

  test("klik počas zablokovania čaká na koniec výpočtu", async ({ page }) => {
    await page.goto(LOOP)
    const demo = page.getByRole("region", { name: "Prečo stránka zamrzne", exact: true })
    const cells = demo.locator('[data-result="block"] td')
    const target = demo.getByRole("button", { name: "Klikni sem" })
    // Po hydratácii sa mení výška scén, preto sa počká na ustálenú polohu.
    await expect(async () => {
      await demo.evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }))
      const before = await target.boundingBox()
      await page.waitForTimeout(500)
      expect(await target.boundingBox()).toEqual(before)
    }).toPass()
    const box = (await target.boundingBox())!
    const session = await page.context().newCDPSession(page)
    await demo.getByRole("button", { name: "Spusti výpočet" }).evaluate((el: HTMLElement) => el.click())
    // Časovač mimo stránky: volanie `page` by pri zapnutom trace čakalo na koniec výpočtu.
    await new Promise((resolve) => setTimeout(resolve, 400))
    const press = (type: "mousePressed" | "mouseReleased") =>
      session.send("Input.dispatchMouseEvent", { type, x: box.x + 20, y: box.y + 10, button: "left", clickCount: 1 })
    await Promise.all([press("mousePressed"), press("mouseReleased")])
    await expect(cells.nth(1)).toHaveText(/^\d{3,} ms$/, { timeout: 30_000 })
    await expect(demo.getByRole("log").locator("p")).toHaveText(["hotovo", "klik"])
  })

  test("klik počas behu workera sa vybaví a započíta", async ({ page }) => {
    await page.goto(LOOP)
    const demo = page.getByRole("region", { name: "Prečo stránka zamrzne", exact: true })
    await demo.scrollIntoViewIfNeeded()
    await demo.getByRole("button", { name: "Web Worker", exact: true }).click()
    await demo.getByRole("button", { name: "Spusti výpočet", exact: true }).click()
    await demo.getByRole("button", { name: "Klikni sem" }).click()
    await expect(demo.getByText("Kliky počas výpočtu: 1", { exact: true })).toBeVisible()
    await expect(demo.locator('[data-result="worker"] td').nth(1)).toHaveText(/^\d+ ms$/, { timeout: 30_000 })
    await expect(demo.getByRole("log").locator("p")).toHaveText(["klik", "hotovo"])
  })

  test("pri obmedzenom pohybe je namiesto spinnera číslo", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" })
    await page.goto(LOOP)
    const spinner = page.locator('[data-spinner="number"]')
    await expect(spinner).toBeVisible()
    // Po hydratácii sa mení výška scén, preto sa posun opakuje, kým meranie nebeží.
    await expect(async () => {
      await spinner.scrollIntoViewIfNeeded()
      await expect(spinner).toHaveText(/^[1-9]\d*$/, { timeout: 1000 })
    }).toPass()
  })
})

test.describe("promise a async", () => {
  test("trace scény sa dajú prekrokovať bez chýb", async ({ page }) => {
    const errors = trackErrors(page)
    await page.goto(PROMISE)
    await expect(scenes(page)).toHaveCount(2)
    for (let i = 0; i < 2; i++) {
      const scene = scenes(page).nth(i)
      await showResult(scene)
      await walk(page, scene)
    }
    await expectNoAxeViolationsBothThemes(page)
    expect(errors).toEqual([])
  })

  test("cesta Promise sa dá spustiť aj krokovať", async ({ page }) => {
    const errors = trackErrors(page)
    await page.goto(PROMISE)
    const card = page.getByRole("region", { name: "Stav Promise", exact: true })
    const button = (name: string) => card.getByRole("button", { name, exact: true })
    await button("Spusti").click()
    await expect(card.getByRole("status")).toHaveText("krok 5/5 · Hotovo")
    await expect(card.getByRole("log").locator("p")).toHaveText(["Anna", "koniec"])
    await expect(card.locator('[data-mark="done"]')).toHaveCount(5)
    await button("Chyba").click()
    for (let i = 0; i < 4; i++) await button("Ďalší krok").click()
    await expect(card.locator('[data-node=".catch"]')).toContainText("konzola: chyba")
    await expect(card.locator('[data-node=".then"]')).toContainText("preskočený")
    await expect(card.locator('[data-mark="done"]')).toHaveCount(0)
    await expect(card.locator("[data-marked]")).toHaveText("  .catch((e) => console.log(e.message))")
    expect(await overflow(page)).toBeLessThanOrEqual(0)
    expect(errors).toEqual([])
  })

  test("all sa zamietne hneď, ostatné úlohy bežia ďalej", async ({ page }) => {
    const errors = trackErrors(page)
    await page.goto("/katalog/")
    const demo = page.getByRole("region", { name: "Promise.all a Promise.race", exact: true })
    await demo.scrollIntoViewIfNeeded()
    const fail = demo.getByRole("checkbox", { name: "B zlyhá" })
    await fail.click()
    await expect(fail).toBeChecked()
    await demo.getByRole("button", { name: "Spusti úlohy", exact: true }).click()
    await expect(changes(demo).getByText("ešte bežia: A, C", { exact: true })).toBeVisible()
    await expect(demo.locator('[data-task="C"]')).toHaveAttribute("data-status", "fulfilled")
    await expect(demo.locator('[data-task="B"]')).toHaveAttribute("data-status", "rejected")
    expect(errors).toEqual([])
  })

  test("prepojené riadky sa vyberajú z klávesnice", async ({ page }) => {
    await page.goto(PROMISE)
    const compare = page.getByRole("region", { name: "Reťaz then a async a await", exact: true })
    const button = compare.getByRole("button", { name: "finally", exact: true })
    await expect(button).toBeVisible()
    await button.focus()
    await expect(button).toHaveAttribute("aria-pressed", "true")
    await expect(compare.locator('[data-linked="true"]')).toHaveCount(3)
    expect(await overflow(page)).toBeLessThanOrEqual(0)
  })
})

test("typický krok sa zmestí do 1280 × 800", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop")
  await page.setViewportSize({ width: 1280, height: 800 })
  const cases = [
    [`${LOOP}#krok-a-microtask-2`, 0, "Model event loopu"],
    [`${PROMISE}#krok-a-3`, 0, "Model callbackov"],
    [`${PROMISE}#krok-c-3`, 1, "Model event loopu"],
  ] as const
  for (const [url, index, visual] of cases) {
    const scene = await open(page, url, index)
    const panel = scene.getByRole("region", { name: "Výsledok", exact: true })
    await alignScene(panel)
    await expect(panel.getByRole("region", { name: visual }), url).toBeInViewport({ ratio: 0.99 })
    await expect(changes(scene), url).toBeInViewport({ ratio: 0.99 })
    await expect(changes(scene).locator("xpath=following-sibling::p[1]"), url).toBeInViewport({ ratio: 0.99 })
  }
})
