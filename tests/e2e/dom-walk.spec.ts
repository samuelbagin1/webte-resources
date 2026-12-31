import { expect, test } from "./test"

import { trackErrors } from "./helpers"

// Lekcia o navigácii je zrušená, ukážka ostáva v katalógu; prístupnosť celého katalógu stráži katalog.spec.ts.
const URL = "/katalog/#dom-walk"

test("prechádzka ukáže text z odsadenia a ten istý výraz v inom zápise", async ({ page }) => {
  const errors = trackErrors(page)
  await page.goto(URL)
  const walk = page.getByRole("region", { name: "Prechádzka po strome" })
  const graph = walk.getByRole("group", { name: "Graf uzlov" })
  const moves = walk.getByRole("group", { name: "Pohyb po strome" })
  const go = (name: string) => moves.getByRole("button", { name, exact: true }).click()
  const current = graph.locator('[aria-current="true"]')
  const explain = walk.locator("[data-walk-explain]")
  const compare = walk.getByRole("table")

  await expect(current).toHaveText("<body>")
  await expect(moves.getByRole("button", { name: "nextSibling" })).toBeDisabled()
  await go("firstChild")
  await expect(current).toHaveText('"↵"')
  await expect(explain).toContainText("textový uzol, nie prvok")
  await expect(walk.locator("[data-walk-facts]")).toContainText("3 · text")
  await expect(walk.locator("[data-walk-source] [data-on]")).toHaveCount(1)
  await expect(compare).toContainText("childNodes.length5")

  await walk.getByRole("button", { name: "v jednom riadku" }).click()
  await expect(walk.getByText("const uzol = document.body.firstChild;", { exact: true })).toBeVisible()
  await expect(current).toHaveText("<p>")
  await expect(compare).toContainText("childNodes.length2")

  await walk.getByRole("button", { name: "odsadené" }).click()
  await walk.getByRole("button", { name: "iba prvky" }).click()
  await expect(graph.getByRole("button", { name: 'text "Druhý"' })).toBeDisabled()
  await graph.getByRole("button", { name: "prvok <b>" }).click()
  await expect(walk.getByText("const uzol = document.body.firstElementChild.firstElementChild;", { exact: true })).toBeVisible()
  expect(errors).toEqual([])
})

test("graf sa zmestí do karty a stránka nepretečie", async ({ page }) => {
  for (const width of [360, 768, 1280]) {
    await page.setViewportSize({ width, height: 800 })
    await page.goto(URL)
    const graph = page.getByRole("group", { name: "Graf uzlov" })
    expect(await graph.evaluate((el) => el.scrollWidth - el.clientWidth), `graf ${width}`).toBeLessThanOrEqual(1)
    const table = page.getByRole("region", { name: "Všetky uzly a iba prvky" })
    expect(await table.evaluate((el) => el.scrollWidth - el.clientWidth), `tabuľka ${width}`).toBeLessThanOrEqual(1)
    expect(await page.evaluate(() => document.documentElement.scrollWidth), `stránka ${width}`).toBeLessThanOrEqual(width)
  }
})
