// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react"
import { afterEach, beforeAll, describe, expect, it } from "vitest"

import { StepLog, type StepLogProps } from "@/components/learn/step-log"
import { StepPlayer } from "@/components/learn/step-player/step-player"
import { useStep } from "@/components/learn/step-player/use-step"
import { summaryRow } from "@/components/learn/summary-row"

beforeAll(() => {
  window.matchMedia ??= ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} })) as never
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as never
  Element.prototype.getAnimations = () => []
})
afterEach(() => {
  cleanup()
  window.location.hash = ""
})

const steps = ["Prvý", "Druhý", "Tretí"].map((title, i) => ({ id: `s${i}`, title }))
function Body(props: Partial<StepLogProps>) {
  const { index } = useStep()
  return <StepLog rows={[summaryRow(`zmena ${index + 1}`)]} {...props} />
}
const scene = (props: Partial<StepLogProps> = {}) => (
  <StepPlayer scene="a" steps={steps} label="Scéna">
    <Body {...props} />
  </StepPlayer>
)
const goTo = (n: number) => fireEvent.click(screen.getByRole("button", { name: new RegExp(`^Krok ${n}:`) }))
const past = () => screen.queryByRole("region", { name: "Predchádzajúce zmeny" })
const entries = () => within(past()!).getAllByRole("list")[0].querySelectorAll(":scope > li")
const texts = () => [...entries()].map((li) => li.textContent)

describe("StepLog", () => {
  it("vrství zmeny krokov v poradí a po návrate os skráti", () => {
    render(scene())
    expect(past()).toBeNull()
    goTo(2)
    goTo(3)
    expect(texts()).toEqual(["1. Prvýzmena 1", "2. Druhýzmena 2"])
    expect(screen.getByRole("region", { name: "Čo sa zmenilo" }).textContent).toContain("zmena 3")
    goTo(2)
    expect(texts()).toEqual(["1. Prvýzmena 1"])
    goTo(1)
    expect(past()).toBeNull()
  })

  it("preskočený krok ostane v osi, so známymi zmenami zo scenára", () => {
    const { unmount } = render(scene())
    goTo(3)
    expect(texts()).toEqual(["1. Prvýzmena 1", "2. DruhýPreskočený krok"])
    unmount()
    render(scene({ entryAt: (i) => ({ rows: [summaryRow(`scenár ${i + 1}`)] }) }))
    goTo(3)
    expect(texts()).toEqual(["1. Prvýscenár 1", "2. Druhýscenár 2"])
  })

  it("nedokončený krok a úpravy používateľa sa nezapíšu", () => {
    const { rerender } = render(scene())
    rerender(scene({ pending: true }))
    goTo(2)
    rerender(scene({ action: <button>Obnoviť krok</button> }))
    goTo(3)
    expect(texts()).toEqual(["1. Prvýzmena 1", "2. DruhýPreskočený krok"])
  })

  it("mimo prehrávača krokov je to obyčajný panel", () => {
    render(<StepLog rows={[summaryRow("úprava")]} />)
    expect(past()).toBeNull()
    expect(screen.getByRole("region", { name: "Čo sa zmenilo" }).textContent).toContain("úprava")
  })
})
