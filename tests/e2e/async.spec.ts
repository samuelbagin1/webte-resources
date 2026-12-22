import { expect, test, type Locator, type Page } from "@playwright/test"

import { expectNoAxeViolationsBothThemes, trackErrors } from "./helpers"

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
    const skip = scene.getByRole("button", { name: "Preskočiť" })
    if (await skip.isVisible()) await skip.click()
    await expect(changes(scene).locator("li").first()).toBeVisible()
    expect(await overflow(page)).toBeLessThanOrEqual(0)
    if (i < count - 1) await scene.getByRole("button", { name: "Ďalší krok" }).click()
  }
}

test.describe("event loop", () => {
  test("tri úryvky sa dajú prekrokovať a callback mení pruh", async ({ page }) => {
    const errors = trackErrors(page)
    await page.goto(LOOP)
    const tabs = page.getByRole("tablist", { name: "Úryvok: Poradie vykonania" }).getByRole("tab")
    await expect(tabs).toHaveCount(3)
    for (let i = 0; i < 3; i++) {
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
    await scene.getByRole("button", { name: "Preskočiť" }).click()
    const board = scene.getByRole("region", { name: "Model event loopu" })
    await expect(board.locator('[data-lane="stack"] [data-flip="cb-c"]')).toHaveAttribute("data-mark", "→")
    await expect(board.locator('[data-lane="task"] [data-flip="cb-b"]')).toBeVisible()
    await expect(changes(scene).getByText("callback C: Microtask Queue → Call Stack", { exact: true })).toBeVisible()
  })

  test("predpoveď poradia ide z klávesnice", async ({ page }) => {
    await page.goto(LOOP)
    const quiz = page.getByRole("region", { name: "Predpoveď poradia: Code 1 · časovač", exact: true })
    await expect(page.getByRole("tab", { name: "Code 1 · časovač", exact: true })).toBeVisible()
    // Správne poradie A, C, B: položku B posuň o jedno miesto nižšie.
    const b = quiz.getByRole("button", { name: "B", exact: true })
    await b.focus()
    await page.keyboard.press("Space")
    await expect(b).toHaveAttribute("aria-pressed", "true")
    await page.keyboard.press("ArrowDown")
    await page.keyboard.press("Space")
    await expect(b).toHaveAttribute("aria-pressed", "false")
    await quiz.getByRole("button", { name: "Skontroluj poradie" }).click()
    await expect(quiz.getByRole("status")).toContainText("Správne.")
  })

  test("zablokovanie, kúsky a worker dokončia výpočet", async ({ page }) => {
    const errors = trackErrors(page)
    await page.goto(LOOP)
    const demo = page.getByRole("region", { name: "Zamrznuté vlákno", exact: true })
    await demo.scrollIntoViewIfNeeded()
    const status = demo.getByRole("status")
    for (const name of ["Zablokuj na 2 s", "Rozdeľ na kúsky (2 s práce)", "Web Worker (2 s práce)"]) {
      await demo.getByRole("button", { name, exact: true }).click()
      // Počas bloku stránka neodpovedá, preto sa čaká až na výsledok tohto behu.
      await expect(changes(demo)).toContainText("výpočet: hotový po", { timeout: 30_000 })
      await expect(status).toHaveText("Výpočet skončil.")
    }
    await demo.getByRole("button", { name: "Klikni počas výpočtu" }).click()
    await expect(demo.getByText("Kliky: 1", { exact: true })).toBeVisible()
    await expect(demo.getByRole("region", { name: "Kód: worker.js" })).toContainText("postMessage")
    expect(await overflow(page)).toBeLessThanOrEqual(0)
    expect(errors).toEqual([])
  })

  test("klik počas behu workera sa vybaví a započíta", async ({ page }) => {
    await page.goto(LOOP)
    const demo = page.getByRole("region", { name: "Zamrznuté vlákno", exact: true })
    await demo.scrollIntoViewIfNeeded()
    const click = demo.getByRole("button", { name: "Klikni počas výpočtu" })
    await demo.getByRole("button", { name: "Web Worker (2 s práce)", exact: true }).click()
    await click.click()
    await expect(demo.getByRole("status")).toHaveText("Výpočet skončil.", { timeout: 30_000 })
    await expect(changes(demo)).toContainText("kliky počas výpočtu: 1")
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
    await expect(scenes(page)).toHaveCount(3)
    for (let i = 0; i < 3; i++) {
      const scene = scenes(page).nth(i)
      await showResult(scene)
      await walk(page, scene)
    }
    await expectNoAxeViolationsBothThemes(page)
    expect(errors).toEqual([])
  })

  test("Promise sa vyrovná iba raz", async ({ page }) => {
    const errors = trackErrors(page)
    await page.goto(PROMISE)
    const card = page.getByRole("region", { name: "Stav Promise", exact: true })
    const reject = card.getByRole("button", { name: 'reject(new Error("chyba"))', exact: true })
    await expect(reject).toBeEnabled()
    await reject.click()
    await expect(changes(card).getByText("stav: pending → rejected", { exact: true })).toBeVisible()
    await expect(card.locator('[data-branch="then"]')).toContainText("preskočený")
    await expect(card.locator('[data-branch="catch"]')).toContainText("spustený")
    await card.getByRole("button", { name: 'resolve("Anna")', exact: true }).click()
    await expect(changes(card).getByText("stav: rejected → rejected (nezmenené)", { exact: true })).toBeVisible()
    expect(errors).toEqual([])
  })

  test("all sa zamietne hneď, ostatné úlohy bežia ďalej", async ({ page }) => {
    const errors = trackErrors(page)
    await page.goto(PROMISE)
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
    [`${LOOP}#krok-a-casovac-2`, 0, "Model event loopu"],
    [`${PROMISE}#krok-a-3`, 0, "Model reťaze"],
    [`${PROMISE}#krok-c-5`, 1, "Model reťaze"],
    [`${PROMISE}#krok-d-6`, 2, "Model event loopu"],
  ] as const
  for (const [url, index, visual] of cases) {
    const scene = await open(page, url, index)
    const panel = scene.getByRole("region", { name: "Výsledok", exact: true })
    await panel.evaluate((node) => {
      node.scrollTop = 0
      node.scrollIntoView({ block: "center" })
    })
    await expect(panel.getByRole("region", { name: visual }), url).toBeInViewport({ ratio: 0.99 })
    await expect(changes(panel), url).toBeInViewport({ ratio: 0.99 })
    await expect(changes(panel).locator("xpath=following-sibling::p[1]"), url).toBeInViewport({ ratio: 0.99 })
  }
})
