import { expect, test } from "./test"

import { expectNoAxeViolationsBothThemes, trackErrors } from "./helpers"

const URL = "/dom/co-je-dom/"

test("uzol označí riadky zdroja a riadok označí uzol", async ({ page }) => {
  const errors = trackErrors(page)
  await page.goto(URL)
  const graph = page.getByRole("region", { name: "Strom DOM dokumentu" })
  const facts = graph.locator("[data-overview-facts]")
  const marked = graph.locator('[data-line][data-linked="true"]')

  await graph.getByRole("button", { name: "prvok <tbody>" }).click()
  await expect(marked).toHaveCount(10)
  await expect(facts).toContainText("nodeName TBODY · rodič <table> · detí v grafe: 2")

  await graph.locator('[data-line="11"]').click()
  await expect(graph.locator('button[aria-current="true"]')).toHaveAccessibleName("prvok <td>")
  await expect(facts).toContainText("rodič <tr>")
  await expectNoAxeViolationsBothThemes(page)
  expect(errors).toEqual([])
})

test("graf je jedna zastávka tabulátora a šípky idú po strome", async ({ page }) => {
  await page.goto(URL)
  const graph = page.getByRole("region", { name: "Strom DOM dokumentu" })
  await expect(graph.locator('button[data-overview-node][tabindex="0"]')).toHaveCount(1)
  await graph.getByRole("button", { name: "objekt prehliadača window" }).focus()
  const focused = page.locator(":focus")
  for (const [key, name] of [
    ["ArrowDown", "objekt prehliadača history"],
    ["ArrowRight", "objekt prehliadača location"],
    ["ArrowRight", "dokument document"],
    ["ArrowDown", "prvok <html>"],
    ["ArrowDown", "prvok <head>"],
    ["ArrowRight", "prvok <body>"],
    ["ArrowUp", "prvok <html>"],
  ]) {
    await page.keyboard.press(key)
    await expect(focused).toHaveAccessibleName(name)
  }
  await page.keyboard.press("Tab")
  await expect(graph.locator("button[data-overview-node]:focus")).toHaveCount(0)
  await page.keyboard.press("Shift+Tab")
  await expect(focused).toHaveAccessibleName("prvok <html>")
})

test("uzly sa neprekrývajú a stránka nepretečie ani pri 360 px", async ({ page }) => {
  for (const width of [360, 768, 1280]) {
    await page.setViewportSize({ width, height: 800 })
    await page.goto(URL)
    const problems = await page.locator("[data-overview-graph]").evaluate((graph) => {
      const bounds = graph.getBoundingClientRect()
      const boxes = [...graph.querySelectorAll("button")].map((b) => [b.textContent, b.getBoundingClientRect()] as const)
      const found = boxes
        .filter(([, box]) => box.left < bounds.left - 0.5 || box.right > bounds.right + 0.5)
        .map(([name]) => `mimo grafu: ${name}`)
      boxes.forEach(([name, a], i) => boxes.slice(i + 1).forEach(([other, b]) => {
        if (a.left < b.right - 0.5 && b.left < a.right - 0.5 && a.top < b.bottom - 0.5 && b.top < a.bottom - 0.5) found.push(`${name} × ${other}`)
      }))
      if (document.documentElement.scrollWidth > window.innerWidth) found.push("stránka pretečie")
      return found
    })
    expect(problems, `šírka ${width}`).toEqual([])
  }
})

test("vo vynútených farbách a pri obmedzenom pohybe ostáva výber viditeľný", async ({ page }) => {
  await page.emulateMedia({ forcedColors: "active", reducedMotion: "reduce" })
  await page.goto(URL)
  const node = page.getByRole("button", { name: "prvok <body>" })
  await node.click()
  await expect(node).toHaveCSS("outline-style", "solid")
  await expect(node).toHaveCSS("transition-property", "none")
})
