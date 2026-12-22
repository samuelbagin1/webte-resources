// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"

import { InstallSection, SkillSection } from "@/components/shell/ai/skill-sections"
import { WebMcpSections } from "@/components/shell/ai/webmcp-sections"
import { INSTALL_COMMAND } from "@/lib/ai/install"

afterEach(() => {
  cleanup()
  vi.unstubAllEnvs()
})

describe("stránka Pre AI asistentov", () => {
  it("má príkaz s repozitárom a skopíruje ho", async () => {
    const writeText = vi.fn(async () => {})
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true })
    render(<InstallSection />)
    expect(INSTALL_COMMAND).toBe("npx skills add samuelbagin1/webte-resources --skill webte-tutor")
    expect(screen.getByText(INSTALL_COMMAND)).toBeTruthy()
    fireEvent.click(screen.getByRole("button", { name: "Kopírovať kód" }))
    await waitFor(() => expect(writeText).toHaveBeenCalledWith(INSTALL_COMMAND))
  })

  it("odkazy na llms súbory rešpektujú basePath", () => {
    vi.stubEnv("NEXT_PUBLIC_BASE_PATH", "/webte")
    render(<InstallSection />)
    expect(screen.getByRole("link", { name: "llms.txt" }).getAttribute("href")).toBe("/webte/llms.txt")
  })

  it("hovorí o verejnom repozitári, hraniciach agenta a súkromí", () => {
    const { container } = render(
      <>
        <SkillSection />
        <InstallSection />
        <WebMcpSections />
      </>
    )
    expect(container.textContent).toContain("repozitár verejný")
    expect(screen.getByRole("heading", { name: "Súkromie" })).toBeTruthy()
    expect(container.textContent).toContain("Agent nevie písať do polí")
    expect(screen.getByRole("link", { name: "webte-author" }).getAttribute("href")).toMatch(
      /\/blob\/main\/skills\/webte-author\/SKILL\.md$/
    )
  })
})
