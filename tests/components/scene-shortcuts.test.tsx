// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest"

import { useCodeTab } from "@/components/learn/code-panel/use-code-tab"
import { ShortcutsHelp } from "@/components/learn/shortcuts-help"
import { StepPlayer } from "@/components/learn/step-player/step-player"
import { useCodeToggleKey } from "@/components/learn/use-code-toggle-key"

beforeAll(() => {
  window.matchMedia ??= ((q: string) => ({
    matches: false,
    media: q,
    addEventListener() {},
    removeEventListener() {},
  })) as never
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as never
  Element.prototype.getAnimations = () => []
})
beforeEach(() => window.localStorage.clear())
afterEach(cleanup)

function Body({ tabs }: { tabs: ("css" | "tailwind" | "html")[] }) {
  const [active] = useCodeTab(tabs)
  const ref = useCodeToggleKey(tabs)
  return (
    <div ref={ref}>
      <p data-testid="tab">{active}</p>
      <input aria-label="pole" />
      <ShortcutsHelp codeToggle={tabs.includes("tailwind")} />
    </div>
  )
}

function mount(tabs: ("css" | "tailwind" | "html")[] = ["css", "tailwind"]) {
  render(
    <StepPlayer scene="a" steps={[{ id: "x", title: "X" }]} label="Scéna">
      <Body tabs={tabs} />
    </StepPlayer>
  )
}

const tab = () => screen.getByTestId("tab").textContent
/** jsdom nepozná `showPopover`, preto dialóg s `popover` považuje za skrytý. */
const dialog = () =>
  screen.queryByRole("dialog", { hidden: true })
const press = (key: string, init: KeyboardEventInit = {}, on?: Element) =>
  fireEvent.keyDown(on ?? document.body, { key, ...init })

describe("klávesa T", () => {
  it("prepína CSS a Tailwind", () => {
    mount()
    press("t")
    expect(tab()).toBe("tailwind")
    press("T", { shiftKey: true })
    expect(tab()).toBe("css")
  })

  it.each(["ctrlKey", "metaKey", "altKey"])("s %s nerobí nič", (mod) => {
    mount()
    press("t", { [mod]: true })
    expect(tab()).toBe("css")
  })

  it("v textovom poli a mimo scény nerobí nič", () => {
    mount()
    press("t", {}, screen.getByRole("textbox"))
    const outside = document.body.appendChild(document.createElement("button"))
    press("t", {}, outside)
    outside.remove()
    expect(tab()).toBe("css")
  })

  it("bez Tailwind záložky výber nemení", () => {
    mount(["css", "html"])
    press("t")
    expect(window.localStorage.getItem("webte:code-tab")).toBeNull()
  })
})

describe("klávesa ?", () => {
  it("otvorí zoznam skratiek so slovenskými popismi", () => {
    mount()
    expect(dialog()).toBeNull()
    press("?", { shiftKey: true })
    expect(dialog()?.textContent).toContain("Klávesové skratky")
    expect(dialog()?.textContent).toContain("Ďalší krok")
    expect(dialog()?.textContent).toContain("Prepnúť CSS a Tailwind")
  })

  it("v poli na písanie a s modifikátorom ho neotvorí", () => {
    mount()
    press("?", {}, screen.getByRole("textbox"))
    press("?", { ctrlKey: true })
    expect(dialog()).toBeNull()
  })

  it("otvorí ho aj tlačidlo", () => {
    mount(["css"])
    fireEvent.click(screen.getByRole("button", { name: "Klávesové skratky" }))
    expect(dialog()?.textContent).not.toContain("Tailwind")
  })
})
