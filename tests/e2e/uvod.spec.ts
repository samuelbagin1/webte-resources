import { expect, test } from "@playwright/test"

import {
  expectNoAxeViolationsBothThemes,
  showResult,
  trackErrors,
} from "./helpers"

const path = "/uvod/ako-funguje-web/"

test("HTTP správy, výber paketu, predpoveď, časová os a výsledok", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  const errors = trackErrors(page)
  await page.goto(`${path}#krok-a-2`)
  const scene = page.locator('[data-scene="network"]')
  const code = scene.getByRole("region", { name: "Kód: Cesta stránky" })
  await expect(code.locator('[data-focus="true"]').first()).toContainText(
    "GET /index.html HTTP/1.1"
  )
  await showResult(scene)
  const packet = scene.getByRole("button", {
    name: /Požiadavka.*GET \/index.html/,
  })
  await expect(packet).toBeVisible()
  expect(
    await packet.evaluate(
      (button) => getComputedStyle(button.closest("li")!).animationName
    )
  ).toBe("none")
  await packet.click()
  await expect(packet).toHaveAttribute("aria-pressed", "true")

  const next = scene.getByRole("button", { name: "Ďalší krok" })
  await next.click()
  await expect(
    scene.getByRole("button", { name: /Odpoveď.*GET \/index.html · 200/ })
  ).toBeVisible()
  await next.click()
  await expect(scene.getByRole("button", { name: "Preskočiť" })).toBeVisible()
  await expect(
    scene.getByRole("button", { name: /Požiadavka.*styly.css/ })
  ).toHaveCount(0)
  await scene.getByRole("button", { name: "Preskočiť" }).click()
  const css = scene.getByRole("button", { name: /Požiadavka.*styly.css/ })
  await css.click()
  const mobileCode = scene.getByRole("tab", { name: "Kód", exact: true })
  if (await mobileCode.isVisible()) await mobileCode.click()
  await expect(code.locator('[data-focus="true"]').first()).toContainText(
    "GET /styly.css HTTP/1.1"
  )
  await showResult(scene)
  await next.click()
  const chart = scene.getByRole("treegrid", { name: "Časová os požiadaviek" })
  await expect(chart.getByRole("rowheader")).toHaveCount(3)
  await expect(chart.getByText(/Nájdené pri čítaní HTML/)).toHaveCount(2)
  await next.click()
  const preview = scene.frameLocator('iframe[title="Náhľad stránky"]')
  await expect(
    preview.getByRole("heading", { name: "Zoznam úloh" })
  ).toBeVisible()
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth)
  ).toBeLessThanOrEqual(page.viewportSize()!.width)
  await expectNoAxeViolationsBothThemes(page)
  expect(errors).toEqual([])
})

test("prepínače vrstiev menia izolovaný dokument a reakciu na kliknutie", async ({
  page,
}) => {
  const network: string[] = []
  page.on("request", (request) => network.push(request.url()))
  await page.goto(path)
  const layers = page.getByRole("group", { name: "Vrstvy stránky" })
  const scene = layers.locator("..")
  const ready = scene.locator('[data-sandbox-ready="true"]')
  // Záložky reagujú až po hydratácii, tú dokazuje pripravený náhľad.
  await expect(ready).toBeAttached()
  await showResult(scene)
  const iframe = scene.locator("iframe")
  await expect(iframe).toHaveAttribute("sandbox", "allow-scripts")
  const frame = iframe.contentFrame()
  const add = frame.getByRole("button", { name: "Pridať" })
  const items = frame.getByRole("listitem")
  await expect(ready).toBeVisible()
  await expect(add).toHaveCSS("background-color", "rgb(36, 75, 103)")
  await add.click()
  await expect(items).toHaveCount(2)
  await expect(
    scene.getByText("po kliknutí · položky v DOM", { exact: true })
  ).toBeVisible()

  await layers.getByRole("switch", { name: "CSS" }).focus()
  await page.keyboard.press("Space")
  await expect(ready).toBeVisible()
  await expect(add).not.toHaveCSS("background-color", "rgb(36, 75, 103)")
  await add.click()
  await expect(items).toHaveCount(2)

  await layers.getByRole("switch", { name: "JS" }).click()
  await expect(ready).toBeVisible()
  await expect(items).toHaveCount(1)
  await add.click()
  await expect(
    scene.getByText("Po kliknutí: žiadna zmena v DOM.")
  ).toBeVisible()
  await expect(items).toHaveCount(1)

  await layers.getByRole("switch", { name: "HTML" }).click()
  await expect(ready).toBeVisible()
  await expect(add).toHaveCount(0)
  const code = scene.getByRole("tab", { name: "Kód", exact: true })
  if (await code.isVisible()) await code.click()
  for (const name of ["index.html", "styly.css", "app.js"]) {
    await scene.getByRole("tab", { name }).click()
    await expect(scene.getByRole("tabpanel", { name })).toBeVisible()
  }
  expect(
    network.filter((url) => /example\.com|\/(styly\.css|app\.js)$/.test(url))
  ).toEqual([])
})

test("chybný cieľ // nerozbije statický server", async ({ request }) => {
  const response = await request.get("http://localhost:4310//")
  expect([400, 404]).toContain(response.status())
  expect((await request.get(path)).status()).toBe(200)
})
