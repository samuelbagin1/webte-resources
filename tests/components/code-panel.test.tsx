// @vitest-environment jsdom
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react"
import {
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest"

import {
  CodePanel,
  type CodePanelTab,
} from "@/components/learn/code-panel/code-panel"
import { StepPlayer } from "@/components/learn/step-player/step-player"
import { useStep } from "@/components/learn/step-player/use-step"

const toastMock = vi.hoisted(() => Object.assign(vi.fn(), { error: vi.fn() }))
vi.mock("@/components/ui/toast", () => ({
  toast: toastMock,
  Toaster: () => null,
}))
vi.mock("@/lib/highlight", () => ({
  highlightToTokens: () => new Promise(() => {}),
}))

const STEPS = [
  { id: "a", title: "A" },
  { id: "b", title: "B" },
  { id: "c", title: "C" },
]
const css: CodePanelTab = {
  id: "css",
  code: {
    lines: [".k {", "  width: 1px;", "  padding: 2px;", "}"],
    introducedAt: [0, 1, 2, 0],
    changedAt: [[], [], [], []],
  },
}
const tw: CodePanelTab = {
  id: "tailwind",
  code: { lines: ["w-1", "p-2"], introducedAt: [0, 1] },
}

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
})
beforeEach(() => {
  localStorage.clear()
  toastMock.mockClear()
})
afterEach(cleanup)

function Index() {
  return <p data-testid="i">{useStep().index}</p>
}

describe("CodePanel", () => {
  it("vykreslí glyfy: + nové, stlmené bez glyfu", () => {
    render(<CodePanel tabs={[css]} step={1} label="Kód" />)
    const lines = document.querySelectorAll("[data-line]")
    expect(lines[1].getAttribute("data-mark")).toBe("new")
    expect(lines[1].textContent).toContain("+")
    expect(lines[0].getAttribute("data-mark")).toBe("plain")
    expect(lines[2].getAttribute("data-mark")).toBe("dim")
    expect(lines[2].textContent).not.toContain("+")
    expect(screen.getAllByText(/Nový riadok/).length).toBeGreaterThan(0)
  })

  it("zmenený riadok má ~", () => {
    const tab: CodePanelTab = {
      id: "css",
      code: { lines: ["a"], introducedAt: [0], changedAt: [[2]] },
    }
    render(<CodePanel tabs={[tab]} step={2} label="Kód" />)
    expect(document.querySelector("[data-line]")!.textContent).toContain("~")
  })

  it("pamätá zvolenú záložku a použije ju aj inde, s fallbackom", async () => {
    const { unmount } = render(
      <CodePanel tabs={[css, tw]} step={0} label="Kód" />
    )
    expect(
      screen.getByRole("tab", { name: "CSS" }).getAttribute("aria-selected")
    ).toBe("true")
    fireEvent.click(screen.getByRole("tab", { name: "Tailwind" }))
    expect(localStorage.getItem("webte:code-tab")).toBe("tailwind")
    unmount()
    render(<CodePanel tabs={[css, tw]} step={0} label="Kód" />)
    await waitFor(() =>
      expect(
        screen
          .getByRole("tab", { name: "Tailwind" })
          .getAttribute("aria-selected")
      ).toBe("true")
    )
    cleanup()
    render(<CodePanel tabs={[css]} step={0} label="Kód" />)
    expect(
      screen.getByRole("tab", { name: "CSS" }).getAttribute("aria-selected")
    ).toBe("true")
  })

  it("klik na stlmený riadok vo StepPlayer skočí na jeho krok", () => {
    const onLineClick = vi.fn()
    render(
      <StepPlayer scene="t" steps={STEPS} label="Scéna">
        <Index />
        <CodePanel tabs={[css]} label="Kód" onLineClick={onLineClick} />
      </StepPlayer>
    )
    expect(screen.getByTestId("i").textContent).toBe("0")
    fireEvent.click(document.querySelector('[data-line="2"]')!)
    expect(screen.getByTestId("i").textContent).toBe("2")
    expect(onLineClick).toHaveBeenCalledWith(2)
  })

  it("riadky majú jedinú zastávku Tab a šípky ju presúvajú", () => {
    render(
      <StepPlayer scene="t2" steps={STEPS} label="Scéna">
        <CodePanel tabs={[css]} label="Kód" />
      </StepPlayer>
    )
    const buttons = [
      ...document.querySelectorAll<HTMLElement>("button[data-line]"),
    ]
    expect(buttons.filter((b) => b.tabIndex === 0)).toHaveLength(1)
    buttons[0].focus()
    fireEvent.keyDown(buttons[0], { key: "ArrowDown" })
    expect(document.activeElement).toBe(buttons[1])
    expect(buttons[1].tabIndex).toBe(0)
  })

  it("hover volá onLineHover", () => {
    const onLineHover = vi.fn()
    render(
      <CodePanel
        tabs={[css]}
        step={0}
        label="Kód"
        onLineClick={() => {}}
        onLineHover={onLineHover}
      />
    )
    fireEvent.mouseEnter(document.querySelector('[data-line="1"]')!)
    expect(onLineHover).toHaveBeenCalledWith(1)
  })

  it("kopírovanie zapíše kód do schránky a ukáže toast", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText },
      configurable: true,
    })
    render(<CodePanel tabs={[css]} step={0} label="Kód" />)
    fireEvent.click(screen.getByRole("button", { name: "Kopírovať kód" }))
    await waitFor(() => expect(toastMock).toHaveBeenCalledWith("Skopírované"))
    // V kroku 0 platí iba prázdne pravidlo, ostatné riadky pribudnú neskôr.
    expect(writeText).toHaveBeenCalledWith(".k {\n}")
  })
})
