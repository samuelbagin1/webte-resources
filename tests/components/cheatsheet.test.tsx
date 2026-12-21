// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"

import { Cheatsheet } from "@/components/learn/cheatsheet"
import { CodeBlock } from "@/components/learn/code-panel/code-block"

vi.mock("@/components/ui/toast", () => ({
  toast: Object.assign(vi.fn(), { error: vi.fn() }),
  Toaster: () => null,
}))

afterEach(cleanup)

describe("CodeBlock", () => {
  it("hneď zobrazí text a po načítaní Shiki pridá farby tokenov", async () => {
    const code = 'const karta = document.querySelector(".karta")'
    const { container } = render(<CodeBlock code={code} lang="javascript" />)
    expect(container.querySelector("pre")!.textContent).toBe(code)
    await waitFor(
      () => expect(container.querySelector("span[style]")).toBeTruthy(),
      { timeout: 5000 }
    )
    expect(container.querySelector("pre")!.textContent).toBe(code)
  })
})

describe("Cheatsheet", () => {
  it("má nadpis, orezaný kód a tlačidlo na kopírovanie", () => {
    const { container } = render(
      <Cheatsheet>{"\n.karta { padding: 20px; }\n"}</Cheatsheet>
    )
    expect(screen.getByRole("region", { name: "Ťahák" })).toBeTruthy()
    expect(container.querySelector("pre")!.textContent).toBe(
      ".karta { padding: 20px; }"
    )
    expect(screen.getByRole("button", { name: "Kopírovať kód" })).toBeTruthy()
  })
})
