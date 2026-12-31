import AxeBuilder from "@axe-core/playwright"
import { expect, type Locator, type Page } from "@playwright/test"

/** Zbiera chyby konzoly a výnimky stránky; volať pred `goto`. */
export function trackErrors(page: Page): string[] {
  const errors: string[] = []
  page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`))
  page.on("console", (m) => {
    // Axe vkladá skript aj do iframe so `sandbox=""` (ukážky atlasu), ktorý
    // skripty zámerne nespúšťa; hlásenie nie je chyba stránky.
    const expected = m
      .text()
      .startsWith("Blocked script execution in 'about:srcdoc'")
    if (m.type() === "error" && !expected) errors.push(`console: ${m.text()}`)
  })
  return errors
}

/** Axe sken (WCAG 2 A a AA) bez porušení. */
export async function expectNoAxeViolations(page: Page): Promise<void> {
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa"])
    .analyze()
  const summary = violations.map(
    (v) =>
      `${v.id}: ${v.help} (${v.nodes.map((n) => n.target.join(" ")).join(" | ")})`
  )
  expect(summary).toEqual([])
}

/**
 * Axe sken vo svetlom aj tmavom režime. Téma je predvolene „system“, preto ju
 * mení emulácia `prefers-color-scheme`; trieda `dark` na `<html>` to potvrdí.
 */
export async function expectNoAxeViolationsBothThemes(
  page: Page
): Promise<void> {
  for (const scheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme: scheme })
    const html = page.locator("html")
    if (scheme === "dark") await expect(html).toHaveClass(/(^|\s)dark(\s|$)/)
    else await expect(html).not.toHaveClass(/(^|\s)dark(\s|$)/)
    // Prechody farieb (tlačidlá, záložky) musia dobehnúť, inak axe zmeria medzistav.
    await page.waitForTimeout(400)
    await expectNoAxeViolations(page)
  }
  await page.emulateMedia({ colorScheme: "light" })
}

/** Riadky panelu „Čo sa zmenilo“ po dobehnutí kroku (panel prestane byť `aria-busy`). */
export async function settledRows(scene: Locator): Promise<string[]> {
  const log = scene.getByRole("region", { name: "Čo sa zmenilo" })
  await expect(log).toHaveAttribute("aria-busy", "false")
  return log.locator("li").allInnerTexts()
}

/**
 * Na mobile je náhľad v záložke „Výsledok“ (obe záložky ostávajú pripojené).
 * Na desktope nerobí nič.
 */
export async function showResult(scope: Page | Locator): Promise<void> {
  const tab = scope.getByRole("tab", { name: "Výsledok" }).first()
  if (await tab.isVisible()) await tab.click()
}

/** Počká, kým je iframe náhľadu načítaný a most pripravený (`data-sandbox-ready`). */
export async function waitSandboxReady(page: Page): Promise<void> {
  await expect(
    page.locator('[data-sandbox-ready="true"]').first()
  ).toBeAttached()
}

/** Na mobile prepne scénu na záložku „Kód“. Na desktope nerobí nič. */
export async function showCode(scope: Page | Locator): Promise<void> {
  const tab = scope.getByRole("tab", { name: "Kód", exact: true })
  if (await tab.isVisible()) await tab.click()
}

/**
 * Klikne na „Kopírovať“ a vráti text, ktorý web zapísal do schránky. Systémová
 * schránka je jedna pre všetky súbežné testy, preto zápis zachytí samotná stránka.
 * Klik sa opakuje, kým stránka nie je hydratovaná.
 */
export async function copyFrom(button: Locator): Promise<string> {
  const page = button.page()
  let text = ""
  await expect(async () => {
    await page.evaluate(() => {
      const store = window as unknown as { copiedText: string }
      store.copiedText = ""
      navigator.clipboard.writeText = async (value) => void (store.copiedText = value)
    })
    await button.click()
    text = await page.evaluate(() => (window as unknown as { copiedText: string }).copiedText)
    expect(text).not.toBe("")
  }).toPass()
  return text
}

/** Zarovná celú scénu (kód, výsledok, panel zmien aj ovládanie) k spodku okna a výsledok vráti na začiatok. */
export async function alignScene(result: Locator) {
  await result.evaluate((node) => {
    node.scrollTop = 0
    node.closest("[data-step-scene], [data-scene]")!.scrollIntoView({ block: "end" })
  })
}
