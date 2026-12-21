// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, describe, expect, it, vi } from "vitest"

import { AxisFacts } from "@/components/learn/axis/axis-facts"
import { CodePanel } from "@/components/learn/code-panel/code-panel"
import { NumberScrubber } from "@/components/learn/code-panel/number-scrubber"
import { PropertyControls } from "@/components/learn/controls/property-controls"

import { flexRow } from "../fixtures/visualizers/axis"
import { controlsFixture } from "../fixtures/visualizers/controls"

afterEach(cleanup)

function scrubber(value = 20) {
  const onChange = vi.fn()
  const onReset = vi.fn()
  render(
    <NumberScrubber
      value={value}
      text={`${value}px`}
      range={{ min: 0, max: 40 }}
      label="padding pravidla .k"
      onChange={onChange}
      onReset={onReset}
    />
  )
  return { spin: screen.getByRole("spinbutton"), onChange, onReset }
}

describe("NumberScrubber", () => {
  it("má slovenský názov, rozsah a mení sa klávesmi", () => {
    const { spin, onChange, onReset } = scrubber()
    expect(spin.getAttribute("aria-label")).toContain("padding pravidla .k")
    expect(spin.getAttribute("aria-valuemax")).toBe("40")
    fireEvent.keyDown(spin, { key: "ArrowUp" })
    fireEvent.keyDown(spin, { key: "ArrowDown", shiftKey: true })
    fireEvent.keyDown(spin, { key: "End" })
    fireEvent.keyDown(spin, { key: "Escape" })
    expect(onChange.mock.calls).toEqual([[21], [10], [40]])
    expect(onReset).toHaveBeenCalledOnce()
  })
  it("ťahanie vodorovne mení hodnotu a orezáva ju", () => {
    const { spin, onChange } = scrubber()
    fireEvent.pointerDown(spin, { clientX: 100, pointerId: 1 })
    fireEvent.pointerMove(spin, { clientX: 120, pointerId: 1 })
    fireEvent.pointerMove(spin, { clientX: 900, pointerId: 1 })
    fireEvent.pointerUp(spin, { pointerId: 1 })
    fireEvent.pointerMove(spin, { clientX: 0, pointerId: 1 })
    expect(onChange.mock.calls).toEqual([[25], [40]])
  })
})

describe("CodePanel s úpravami", () => {
  const code = {
    lines: [".k {", "  padding: 20px;", "}"],
    introducedAt: [0, 0, 0],
  }
  const edit = {
    refs: [
      { selector: ".k", off: false },
      { selector: ".k", prop: "padding", value: "20px", off: false },
      null,
    ],
    numbers: [{ selector: ".k", prop: "padding", min: 0, max: 40 }],
    toggles: true,
    onValue: vi.fn(),
    onReset: vi.fn(),
    onToggle: vi.fn(),
  }

  it("políčko hlási deklaráciu, číslo mení celú hodnotu, riadok ostáva klikateľný", async () => {
    const onLineClick = vi.fn()
    render(
      <CodePanel
        label="Kód"
        tabs={[{ id: "css", code, edit }]}
        onLineClick={onLineClick}
      />
    )
    await userEvent.click(
      screen.getByRole("checkbox", {
        name: "Použiť deklaráciu padding pravidla .k",
      })
    )
    expect(edit.onToggle).toHaveBeenCalledWith(".k", "padding")
    fireEvent.keyDown(screen.getByRole("spinbutton"), { key: "ArrowUp" })
    expect(edit.onValue).toHaveBeenCalledWith(".k", "padding", "21px")
    expect(onLineClick).not.toHaveBeenCalled()
    await userEvent.click(
      screen.getByRole("button", { name: "Riadok 2: prejsť na krok" })
    )
    expect(onLineClick).toHaveBeenCalledWith(1)
    expect(onLineClick).toHaveBeenCalledTimes(1)
  })
})

describe("PropertyControls", () => {
  it("prepínač hlási hodnotu; v záložke Tailwind je bez zápisu neaktívny", async () => {
    const onChange = vi.fn()
    const { rerender } = render(
      <PropertyControls
        controls={controlsFixture}
        values={[undefined, undefined, undefined]}
        onChange={onChange}
      />
    )
    await userEvent.click(screen.getByRole("button", { name: "border-box" }))
    expect(onChange).toHaveBeenCalledWith(controlsFixture[1], "border-box")
    rerender(
      <PropertyControls
        controls={controlsFixture}
        values={[undefined, undefined, undefined]}
        onChange={onChange}
        tailwind
      />
    )
    expect(screen.getByText(/iba záložku CSS/)).toBeTruthy()
  })
})

describe("AxisFacts", () => {
  it("vypíše poradie, voľné miesto a flex položiek", () => {
    render(<AxisFacts {...flexRow} />)
    expect(screen.getByText(/1, 2, 3; voľné miesto 160/)).toBeTruthy()
    expect(screen.getAllByRole("row")).toHaveLength(4)
  })
})
