import AxeBuilder from "@axe-core/playwright"
import { expect, type Page } from "@playwright/test"

/** Zbiera chyby konzoly a výnimky stránky; volať pred `goto`. */
export function trackErrors(page: Page): string[] {
  const errors: string[] = []
  page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`))
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(`console: ${m.text()}`)
  })
  return errors
}

/** Axe sken (WCAG 2 A a AA) bez porušení. */
export async function expectNoAxeViolations(page: Page): Promise<void> {
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa"])
    .analyze()
  const summary = violations.map(
    (v) => `${v.id}: ${v.help} (${v.nodes.map((n) => n.target.join(" ")).join(" | ")})`
  )
  expect(summary).toEqual([])
}

/**
 * Na mobile je náhľad v záložke „Výsledok“ (obe záložky ostávajú pripojené).
 * Na desktope nerobí nič.
 */
export async function showResult(page: Page): Promise<void> {
  const tab = page.getByRole("tab", { name: "Výsledok" }).first()
  if (await tab.isVisible()) await tab.click()
}

/** Počká, kým je iframe náhľadu načítaný a most pripravený (`data-sandbox-ready`). */
export async function waitSandboxReady(page: Page): Promise<void> {
  await expect(page.locator('[data-sandbox-ready="true"]').first()).toBeAttached()
}

/** Na mobile prepne scénu na záložku „Kód“. Na desktope nerobí nič. */
export async function showCode(page: Page): Promise<void> {
  const tab = page.getByRole("tab", { name: "Kód", exact: true })
  if (await tab.isVisible()) await tab.click()
}
