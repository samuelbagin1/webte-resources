import { expect, test, type Locator, type Page } from "./test"

import { alignScene, copyFrom, expectNoAxeViolationsBothThemes, trackErrors } from "./helpers"

const FETCH = "/javascript/fetch/"
const STORE = "/javascript/uloziska/"

const overflow = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
const changes = (scope: Locator) => scope.getByRole("region", { name: "Čo sa zmenilo" })
const players = (page: Page) => page.locator('[data-slot="step-player"]')

/** Na mobile počká na záložky (vzniknú po hydratácii) a otvorí „Výsledok“. */
async function showResult(scene: Locator) {
  if (scene.page().viewportSize()!.width >= 768) return
  const tab = scene.getByRole("tab", { name: "Výsledok", exact: true })
  await tab.click()
  await expect(tab).toHaveAttribute("aria-selected", "true")
}

async function open(page: Page, url: string, index = 0) {
  await page.goto(url)
  const scene = players(page).nth(index)
  await showResult(scene)
  // Hash sa číta až po hydratácii, dovtedy tlačidlá nemajú obsluhu.
  const step = /#krok-.*-(\d+)$/.exec(url)?.[1]
  if (step) await expect(scene.getByText(new RegExp(`^krok ${step}/`))).toBeVisible()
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

/** Text, ktorý tlačidlo „Kopírovať“ vloží do schránky. */
const copied = (scope: Locator) => copyFrom(scope.getByRole("button", { name: "Kopírovať" }).first())

/** Spustí skopírovaný kód ako v konzole stránky a vráti jeho výpisy. */
const paste = (page: Page, source: string) =>
  page.evaluate(async (code) => {
    const lines: string[] = []
    const log = console.log
    console.log = (...args: unknown[]) => void lines.push(args.map(String).join(" "))
    new Function(code)()
    await new Promise((resolve) => setTimeout(resolve, 500))
    console.log = log
    return lines
  }, source)

test.describe("fetch", () => {
  test("všetky vetvy a zápisy sa dajú prekrokovať bez chýb", async ({ page }) => {
    const errors = trackErrors(page)
    await page.goto(FETCH)
    for (const [list, index] of [["Cesta požiadavky", 0], ["XHR, jQuery a Axios", 1]] as const) {
      const tabs = page.getByRole("tablist", { name: `Variant: ${list}`, exact: true }).getByRole("tab")
      const count = await tabs.count()
      for (let i = 0; i < count; i++) {
        await tabs.nth(i).click()
        await expect(tabs.nth(i)).toHaveAttribute("aria-selected", "true")
        const scene = players(page).nth(index)
        await showResult(scene)
        await walk(page, scene)
      }
    }
    await expectNoAxeViolationsBothThemes(page)
    expect(errors).toEqual([])
  })

  test("404 nezamietne fetch a bez internetu ide kód do catch", async ({ page }) => {
    const scene = await open(page, `${FETCH}#krok-a-404-2`)
    const card = scene.getByRole("region", { name: "Odpoveď fetch", exact: true })
    await expect(card).toContainText("404 Not Found")
    await expect(card).toContainText("fulfilled")
    await expect(changes(scene).getByText("res.ok: false", { exact: true })).toBeVisible()
    await page.getByRole("tab", { name: "Bez internetu", exact: true }).click()
    const offline = players(page).first()
    await showResult(offline)
    await offline.getByRole("button", { name: /^Krok 4:/ }).click()
    await expect(offline.getByRole("region", { name: "Konzola", exact: true })).toContainText("TypeError: Failed to fetch")
  })

  test("Axios vráti hotové dáta jedným Promise", async ({ page }) => {
    const scene = await open(page, `${FETCH}#krok-b-axios-2`, 1)
    const card = scene.getByRole("region", { name: "Odpoveď Axios", exact: true })
    await expect(card).toContainText("pending")
    await scene.getByRole("button", { name: /^Krok 4:/ }).click()
    await expect(card).toContainText("fulfilled")
    await expect(scene.getByRole("region", { name: "Dáta z res.json()", exact: true })).toHaveCount(0)
    await expect(scene.getByRole("list", { name: "Zoznam v stránke" }).locator("li")).toHaveCount(3)
  })

  test("skopírovaný kód scény naozaj vytvorí zoznam", async ({ page }, info) => {
    test.skip(info.project.name !== "desktop")
    const errors = trackErrors(page)
    await page.goto(FETCH)
    const code = await copied(players(page).first())
    expect(code).toContain("if (!res.ok)")
    const before = await page.locator("body > ul").count()
    await paste(page, code)
    await expect(page.locator("body > ul")).toHaveCount(before + 1)
    await expect(page.locator("body > ul").last().locator("li")).toHaveText(["Položka 1", "Položka 2", "Položka 3"])
    const tab = page.getByRole("tab", { name: "XMLHttpRequest", exact: true })
    await tab.click()
    await expect(tab).toHaveAttribute("aria-selected", "true")
    await paste(page, await copied(players(page).nth(1)))
    await expect(page.locator("body > ul")).toHaveCount(before + 2)
    await expect(page.locator("body > ul").last().locator("li")).toHaveText(["Položka 1", "Položka 2", "Položka 3"])
    expect(errors).toEqual([])
  })

  test("skutočný fetch a XHR vrátia súbor, 404 a chybu siete", async ({ page, context }) => {
    await page.goto("/katalog/")
    const real = page.getByRole("region", { name: "Skutočná požiadavka cez fetch", exact: true })
    const log = real.getByRole("log")
    await real.getByRole("button", { name: "Načítaj data.json", exact: true }).click()
    await expect(log.locator("p")).toHaveText(["200 true", "3"])
    await real.getByRole("button", { name: "Načítaj chýbajúci súbor", exact: true }).click()
    await expect(log.locator("p")).toHaveText(["404 false", "Error: HTTP 404"])
    await context.setOffline(true)
    await real.getByRole("button", { name: "Načítaj data.json", exact: true }).click()
    await expect(log.locator("p")).toHaveText([/^TypeError/])
    await context.setOffline(false)
    const xhr = page.getByRole("region", { name: "Skutočná požiadavka cez XMLHttpRequest", exact: true })
    await xhr.getByRole("button", { name: "Načítaj data.json", exact: true }).click()
    await expect(xhr.getByRole("log")).toContainText("readyState 4")
    await expect(xhr.getByRole("log")).toContainText("status 200")
  })

  test("dva Promise, JSON a XML", async ({ page }) => {
    const errors = trackErrors(page)
    const scene = await open(page, `${FETCH}#krok-a-ok-2`)
    const parsed = scene.getByRole("region", { name: "Dáta z res.json()", exact: true })
    await expect(parsed).toContainText("nezavolané")
    await scene.getByRole("button", { name: /^Krok 4:/ }).click()
    await expect(parsed).toContainText("pending")
    await scene.getByRole("button", { name: /^Krok 5:/ }).click()
    await expect(parsed).toContainText("fulfilled")
    await expect(scene.getByRole("region", { name: "Stránka", exact: true })).toContainText("zatiaľ bez zoznamu")
    const compare = page.getByRole("region", { name: "JSON a XML", exact: true })
    const [json, xml] = await Promise.all(
      ["data.json", "data.xml"].map(async (file) => (await (await page.request.get(`/api/${file}`)).body()).length)
    )
    await expect(compare.locator("[data-bytes]")).toHaveText([`${json} B`, `${xml} B`])
    await compare.getByRole("button", { name: "cena", exact: true }).click()
    await expect(compare.locator('[data-linked="true"]')).toHaveCount(6)
    const broken = page.getByRole("region", { name: "Neplatný JSON v odpovedi", exact: true })
    await broken.getByRole("button", { name: "Spusti", exact: true }).click()
    await expect(broken.getByRole("log")).toContainText("SyntaxError")
    expect(await overflow(page)).toBeLessThanOrEqual(0)
    expect(errors).toEqual([])
  })
})

/** Záznamy, ktoré ukážka nesmie meniť ani ukázať. */
const plantForeign = (page: Page) =>
  page.evaluate(() => {
    localStorage.setItem("cudzi-kluc", "tajne-local")
    sessionStorage.setItem("cudzia-relacia", "tajne-session")
    document.cookie = "cudzia=tajne-cookie; path=/"
  })

const everything = (page: Page) =>
  page.evaluate(() => ({
    local: { ...localStorage },
    session: { ...sessionStorage },
    cookie: document.cookie,
  }))

const demoLeft = async (page: Page) => {
  const all = await everything(page)
  return [...Object.keys(all.local), ...Object.keys(all.session), all.cookie].filter((k) => k.includes("webte-demo:"))
}

test.describe("úložiská", () => {
  test("kroky píšu iba demo kľúče a cudzie ostanú bez zmeny", async ({ page }) => {
    const errors = trackErrors(page)
    const scene = await open(page, STORE)
    await plantForeign(page)
    const inspector = scene.getByRole("region", { name: "Úložiská prehliadača", exact: true })
    for (const name of ["localStorage", "sessionStorage", "Cookie"]) {
      await page.getByRole("tab", { name, exact: true }).click()
      await showResult(scene)
      await walk(page, scene)
      await expect(inspector).not.toContainText("cudzi")
      await expect(inspector).not.toContainText("tajne")
    }
    await page.getByRole("tab", { name: "sessionStorage", exact: true }).click()
    await showResult(scene)
    await expect(inspector).toContainText("krok")
    await scene.getByRole("button", { name: "Vyčistiť demo", exact: true }).click()
    expect(await demoLeft(page)).toEqual([])
    const after = await everything(page)
    expect(after.local["cudzi-kluc"]).toBe("tajne-local")
    expect(after.session["cudzia-relacia"]).toBe("tajne-session")
    expect(after.cookie).toContain("cudzia=tajne-cookie")
    await expectNoAxeViolationsBothThemes(page)
    expect(errors).toEqual([])
  })

  test("objekt sa uloží ako [object Object] a cookie po 10 s zmizne", async ({ page }) => {
    const scene = await open(page, `${STORE}#krok-a-local-3`)
    await expect(changes(scene).getByText(/^konzola: \[object Object\]/)).toBeVisible()
    await page.getByRole("tab", { name: "Cookie", exact: true }).click()
    await showResult(scene)
    const cookie = scene.locator('[data-key="webte-demo:navstevy"]')
    await expect(cookie).toContainText("vyprší o")
    await expect(cookie).toHaveAttribute("data-mark", "−", { timeout: 20_000 })
    expect((await everything(page)).cookie).not.toContain("webte-demo:navstevy")
    await expect(cookie).toContainText("vypršala")
  })

  test("zakázaný zápis ukáže upozornenie bez chyby stránky", async ({ page }) => {
    const errors = trackErrors(page)
    await page.addInitScript(() => {
      const set = Storage.prototype.setItem
      Storage.prototype.setItem = function (key: string, value: string) {
        if (key.startsWith("webte-demo:")) throw new DOMException("plné", "QuotaExceededError")
        set.call(this, key, value)
      }
    })
    const scene = await open(page, `${STORE}#krok-a-local-1`)
    await expect(scene.getByRole("alert")).toContainText("QuotaExceededError")
    expect(errors).toEqual([])
  })

  test("druhý tab: kópia sessionStorage, udalosť storage a obnovenie", async ({ page, context }) => {
    const errors = trackErrors(page)
    await page.goto("/katalog/")
    const demo = page.getByRole("region", { name: "Taby a udalosť storage", exact: true })
    const count = demo.getByRole("button", { name: "Zvýš počítadlo tabu", exact: true })
    await expect(count).toBeEnabled()
    await plantForeign(page)
    await count.click()
    await expect(demo.locator("[data-tab-value]")).toHaveText("1")

    const [copy] = await Promise.all([
      context.waitForEvent("page"),
      demo.getByRole("button", { name: "Otvor v novom tabe", exact: true }).click(),
    ])
    const copyErrors = trackErrors(copy)
    const other = copy.getByRole("region", { name: "Taby a udalosť storage", exact: true })
    await expect(other.locator("[data-tab-value]")).toHaveText("1")
    await other.getByRole("button", { name: "Zvýš počítadlo tabu", exact: true }).click()
    await expect(other.locator("[data-tab-value]")).toHaveText("2")
    await expect(demo.locator("[data-tab-value]")).toHaveText("1")

    await other.getByRole("button", { name: "Prepni tému karty", exact: true }).click()
    const events = demo.getByRole("region", { name: "Udalosti storage", exact: true })
    await expect(events.getByRole("listitem")).toHaveText(['webte-demo:vzhlad: nič → "tmavy"'])
    await expect(demo.locator("[data-card]")).toHaveText("Ukážková karta: tmavá téma")
    await expect(other.getByRole("region", { name: "Udalosti storage", exact: true }).getByRole("listitem")).toHaveCount(0)

    const [fresh] = await Promise.all([
      context.waitForEvent("page"),
      demo.getByRole("button", { name: "Otvor s noopener", exact: true }).click(),
    ])
    const clean = fresh.getByRole("region", { name: "Taby a udalosť storage", exact: true })
    // Tab s `noopener` má nový proces; prvé načítanie systémových písiem v ňom trvá
    // na macOS vyše 2 s na každej stránke a pri záťaži násobne viac.
    await expect(clean.getByRole("button", { name: "Zvýš počítadlo tabu", exact: true })).toBeEnabled({ timeout: 25_000 })
    await expect(clean.locator("[data-tab-value]")).toHaveText("nič")

    await page.reload()
    await expect(demo.locator("[data-tab-value]")).toHaveText("1")
    await expect(demo.locator("[data-card]")).toHaveText("Ukážková karta: tmavá téma")
    await demo.getByRole("button", { name: "Vyčistiť demo", exact: true }).click()
    await expect(demo.locator("[data-tab-value]")).toHaveText("nič")
    const after = await everything(page)
    expect(after.local["cudzi-kluc"]).toBe("tajne-local")
    expect(after.local["webte-demo:vzhlad"]).toBeUndefined()
    expect(errors.concat(copyErrors)).toEqual([])
  })
})

test("typický krok sa zmestí do 1280 × 800", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop")
  await page.setViewportSize({ width: 1280, height: 800 })
  const cases = [
    [`${FETCH}#krok-a-ok-2`, 0, "Model požiadavky"],
    [`${FETCH}#krok-a-ok-5`, 0, "Model požiadavky"],
    [`${FETCH}#krok-a-ok-6`, 0, "Model požiadavky"],
    [`${FETCH}#krok-b-xhr-4`, 1, "Model požiadavky"],
    [`${FETCH}#krok-b-ajax-4`, 1, "Model požiadavky"],
    [`${FETCH}#krok-b-axios-4`, 1, "Model požiadavky"],
    [`${STORE}#krok-a-local-6`, 0, "Úložiská prehliadača"],
    [`${STORE}#krok-a-cookie-5`, 0, "Úložiská prehliadača"],
  ] as const
  for (const [url, index, visual] of cases) {
    const scene = await open(page, url, index)
    const panel = scene.getByRole("region", { name: "Výsledok", exact: true })
    await expect(changes(scene).locator("li").first(), url).toBeVisible()
    await alignScene(panel)
    await expect(panel.getByRole("region", { name: visual, exact: true }), url).toBeInViewport({ ratio: 0.99 })
    await expect(changes(scene), url).toBeInViewport({ ratio: 0.99 })
    await expect(changes(scene).locator("xpath=following-sibling::p[1]"), url).toBeInViewport({ ratio: 0.99 })
  }
})
