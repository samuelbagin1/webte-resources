// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react"
import { createAgent } from "@ui-sdk/react/agent"
import {
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest"

import { StepPlayer } from "@/components/learn/step-player/step-player"
import { useStep } from "@/components/learn/step-player/use-step"

const STEPS = [
  { id: "a1", title: "Prvý" },
  { id: "a2", title: "Druhý" },
  { id: "a3", title: "Tretí" },
  { id: "a4", title: "Štvrtý" },
]

function Scene() {
  const { index, step } = useStep()
  return <p data-testid="scena">{`${index}:${step.id}`}</p>
}

function mount(props: Partial<Parameters<typeof StepPlayer>[0]> = {}) {
  return render(
    <StepPlayer scene="a" steps={STEPS} label="Ukážková scéna" {...props}>
      <Scene />
    </StepPlayer>
  )
}

const current = () => screen.getByTestId("scena").textContent
const prev = () => screen.getByRole("button", { name: "Predchádzajúci krok" })
const next = () => screen.getByRole("button", { name: "Ďalší krok" })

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
  Element.prototype.scrollIntoView = function () {}
})
beforeEach(() => {
  window.history.replaceState(null, "", "/")
})
afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

describe("StepPlayer: tlačidlá a krajné kroky", () => {
  it("začína na prvom kroku, Predchádzajúci je aria-disabled", () => {
    mount()
    expect(current()).toBe("0:a1")
    expect(prev().getAttribute("aria-disabled")).toBe("true")
    expect(next().getAttribute("aria-disabled")).toBeNull()
  })

  it("Ďalší a Predchádzajúci menia krok, na konci je Ďalší zablokovaný", () => {
    mount()
    fireEvent.click(next())
    expect(current()).toBe("1:a2")
    expect(prev().getAttribute("aria-disabled")).toBeNull()
    fireEvent.click(next())
    fireEvent.click(next())
    expect(current()).toBe("3:a4")
    expect(next().getAttribute("aria-disabled")).toBe("true")
    fireEvent.click(next())
    expect(current()).toBe("3:a4")
    fireEvent.click(prev())
    expect(current()).toBe("2:a3")
  })

  it("bod kroku skočí na krok a má aria-current práve jeden", () => {
    mount()
    fireEvent.click(screen.getByRole("button", { name: "Krok 3: Tretí" }))
    expect(current()).toBe("2:a3")
    const dots = screen.getAllByRole("button", { name: /^Krok \d:/ })
    expect(
      dots.filter((d) => d.getAttribute("aria-current") === "step")
    ).toHaveLength(1)
    expect(dots[2].getAttribute("aria-current")).toBe("step")
    expect(dots.filter((d) => d.tabIndex === 0)).toHaveLength(1)
  })

  it("Od začiatku vráti na prvý krok", () => {
    mount()
    fireEvent.click(next())
    fireEvent.click(next())
    fireEvent.click(screen.getByRole("button", { name: "Od začiatku" }))
    expect(current()).toBe("0:a1")
  })

  it("oznamuje názov kroku v živej oblasti", () => {
    mount()
    expect(screen.getByRole("status").textContent).toBe("Krok 1 z 4: Prvý")
    fireEvent.click(next())
    expect(screen.getByRole("status").textContent).toBe("Krok 2 z 4: Druhý")
  })
})

describe("StepPlayer: klávesy", () => {
  it("šípky menia krok, keď je fokus na body", () => {
    mount()
    fireEvent.keyDown(document.body, { key: "ArrowRight" })
    fireEvent.keyDown(document.body, { key: "ArrowRight" })
    expect(current()).toBe("2:a3")
    fireEvent.keyDown(document.body, { key: "ArrowLeft" })
    expect(current()).toBe("1:a2")
  })

  it("R vráti na začiatok", () => {
    mount()
    fireEvent.keyDown(document.body, { key: "ArrowRight" })
    fireEvent.keyDown(document.body, { key: "r" })
    expect(current()).toBe("0:a1")
  })

  it("šípky fungujú aj s fokusom vnútri scény", () => {
    mount()
    next().focus()
    fireEvent.keyDown(next(), { key: "ArrowRight" })
    expect(current()).toBe("1:a2")
  })

  it("ignoruje klávesy v poli na písanie, s modifikátorom a mimo scény", () => {
    render(
      <>
        <input aria-label="pole" />
        <button type="button">mimo</button>
        <StepPlayer scene="a" steps={STEPS} label="Scéna">
          <Scene />
        </StepPlayer>
      </>
    )
    fireEvent.keyDown(screen.getByLabelText("pole"), { key: "ArrowRight" })
    fireEvent.keyDown(screen.getByRole("button", { name: "mimo" }), {
      key: "ArrowRight",
    })
    fireEvent.keyDown(document.body, { key: "ArrowRight", metaKey: true })
    expect(current()).toBe("0:a1")
  })

  it("medzera na tlačidle ho iba aktivuje, neprepína prehrávanie dvakrát", () => {
    mount()
    next().focus()
    fireEvent.keyDown(next(), { key: " " })
    expect(screen.getByRole("button", { name: "Prehrať" })).toBeTruthy()
  })

  it("medzera na body spustí prehrávanie", () => {
    vi.useFakeTimers()
    mount()
    act(() => {
      fireEvent.keyDown(document.body, { key: " " })
    })
    expect(screen.getByRole("button", { name: "Pozastaviť" })).toBeTruthy()
  })
})

describe("StepPlayer: autoplay", () => {
  it("posúva po intervale a na poslednom kroku sa zastaví", () => {
    vi.useFakeTimers()
    mount()
    fireEvent.click(screen.getByRole("button", { name: "Prehrať" }))
    expect(current()).toBe("0:a1")
    act(() => void vi.advanceTimersByTime(1000))
    expect(current()).toBe("1:a2")
    act(() => void vi.advanceTimersByTime(2000))
    expect(current()).toBe("3:a4")
    expect(screen.getByRole("button", { name: "Prehrať" })).toBeTruthy()
    act(() => void vi.advanceTimersByTime(5000))
    expect(current()).toBe("3:a4")
  })

  it("krok trvá sekundu na každý riadok, aj po ručnom posune", () => {
    vi.useFakeTimers()
    mount({ linesAt: (i: number) => [2, 1, 3, 1][i] })
    fireEvent.click(screen.getByRole("button", { name: "Prehrať" }))
    act(() => void vi.advanceTimersByTime(1999))
    expect(current()).toBe("0:a1")
    act(() => void vi.advanceTimersByTime(1))
    expect(current()).toBe("1:a2")
    act(() => void vi.advanceTimersByTime(500))
    fireEvent.click(screen.getByRole("button", { name: "Krok 3: Tretí" }))
    act(() => void vi.advanceTimersByTime(2999))
    expect(current()).toBe("2:a3")
    act(() => void vi.advanceTimersByTime(1))
    expect(current()).toBe("3:a4")
  })

  it("pauza zastaví posun", () => {
    vi.useFakeTimers()
    mount()
    fireEvent.click(screen.getByRole("button", { name: "Prehrať" }))
    act(() => void vi.advanceTimersByTime(1000))
    fireEvent.click(screen.getByRole("button", { name: "Pozastaviť" }))
    act(() => void vi.advanceTimersByTime(5000))
    expect(current()).toBe("1:a2")
  })

  it("prehrávanie na poslednom kroku začne odznova", () => {
    vi.useFakeTimers()
    mount()
    fireEvent.click(screen.getByRole("button", { name: "Krok 4: Štvrtý" }))
    fireEvent.click(screen.getByRole("button", { name: "Prehrať" }))
    expect(current()).toBe("0:a1")
  })
})

describe("StepPlayer: hash v URL", () => {
  it("načíta začiatočný krok z #krok-a-3", () => {
    window.history.replaceState(null, "", "/#krok-a-3")
    mount()
    expect(current()).toBe("2:a3")
  })

  it("hash inej scény alebo mimo rozsahu ignoruje", () => {
    window.history.replaceState(null, "", "/#krok-b-3")
    mount()
    expect(current()).toBe("0:a1")
    cleanup()
    window.history.replaceState(null, "", "/#krok-a-99")
    mount()
    expect(current()).toBe("0:a1")
  })

  it("zmenu kroku zapíše cez replaceState bez nového záznamu v histórii", () => {
    mount()
    const before = window.history.length
    expect(window.location.hash).toBe("")
    fireEvent.click(next())
    expect(window.location.hash).toBe("#krok-a-2")
    fireEvent.click(next())
    expect(window.location.hash).toBe("#krok-a-3")
    expect(window.history.length).toBe(before)
  })

  it("reaguje na zmenu hashu", () => {
    mount()
    act(() => {
      window.history.replaceState(null, "", "/#krok-a-4")
      window.dispatchEvent(new HashChangeEvent("hashchange"))
    })
    expect(current()).toBe("3:a4")
  })
})

describe("StepPlayer: agent", () => {
  it("agent nájde pomenované ovládanie a vie ísť na krok", async () => {
    const agent = createAgent()
    mount()

    const entries = agent
      .snapshot()
      .filter((e) => !e.offPage && e.component !== "more")
    for (const entry of entries)
      expect(
        entry.label,
        `${entry.component} ${entry.ref} nemá názov`
      ).toBeTruthy()
    const player = entries.find((e) => e.label === "Ukážková scéna")
    expect(player, "StepPlayer chýba v snapshote").toBeTruthy()
    expect(player?.actions).toEqual(
      expect.arrayContaining(["next", "prev", "goTo", "reset", "play", "pause"])
    )

    const nextResult = await agent.act({
      steps: [{ ref: "Ukážková scéna", action: "next" }],
    })
    expect(nextResult.ok, nextResult.error?.message).toBe(true)
    expect(current()).toBe("1:a2")

    const goResult = await agent.act({
      steps: [{ ref: "Ukážková scéna", action: "goTo", args: ["a4"] }],
    })
    expect(goResult.ok, goResult.error?.message).toBe(true)
    expect(current()).toBe("3:a4")

    const reset = await agent.act({
      steps: [{ ref: "Ukážková scéna", action: "reset" }],
    })
    expect(reset.ok, reset.error?.message).toBe(true)
    expect(current()).toBe("0:a1")
  })
})

describe("poradie ovládania", () => {
  it("na úzkom displeji lištu presunie nad obsah CSS, bez nového pripojenia", () => {
    mount()
    // Ovládanie je spodný riadok spoločného rámu scény, nie samostatný box.
    const frame = document.querySelector('[data-slot="scene-frame"]')!.firstElementChild!
    const controls = frame.lastElementChild!
    expect(controls.contains(screen.getByRole("slider"))).toBe(true)
    expect(controls.className).toContain("max-md:order-first")
  })
})
