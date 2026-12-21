// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it } from "vitest"

import { LinkStates } from "@/components/learn/link-states"
import { SpecificityCalculator } from "@/components/learn/specificity/specificity-calculator"
import { WhichWins } from "@/components/learn/specificity/which-wins"

afterEach(cleanup)

const type = (value: string) =>
  fireEvent.change(screen.getByRole("textbox", { name: "Selektor" }), {
    target: { value },
  })

describe("SpecificityCalculator", () => {
  it("spočíta vektor a neplatný zápis ohlási", () => {
    render(<SpecificityCalculator />)
    type("#a .b li")
    expect(screen.getByText(/Špecificita: \(1,1,1\)/)).toBeTruthy()
    type("li[")
    expect(screen.getByText(/Neplatný selektor/)).toBeTruthy()
  })
})

describe("WhichWins", () => {
  const rounds = [
    { a: ".x", b: "p" },
    { a: ".x", b: ".y" },
  ]
  const pick = (name: RegExp) =>
    fireEvent.click(screen.getByRole("button", { name }))

  it("vyhodnotí kolá, pri remíze vyhrá neskoršie B a ukáže skóre", () => {
    render(<WhichWins rounds={rounds} />)
    pick(/^A/)
    expect(screen.getByText(/Správne/)).toBeTruthy()
    pick(/Ďalšie kolo/)
    pick(/^A/)
    expect(screen.getByText(/Nesprávne/)).toBeTruthy()
    expect(screen.getByText(/neskôr/)).toBeTruthy()
    expect(screen.getByText(/Skóre: 1 z 2/)).toBeTruthy()
    pick(/Hrať znova/)
    expect(screen.getByText(/Kolo 1 z 2/)).toBeTruthy()
  })
})

describe("LinkStates", () => {
  const color = () => screen.getByTestId("link-winner").textContent
  const up = (selector: string) =>
    fireEvent.click(
      screen.getByRole("button", { name: `Posunúť ${selector} vyššie` })
    )

  it("po posunutí hover nad link prestane hover fungovať", () => {
    render(<LinkStates />)
    fireEvent.click(screen.getByRole("checkbox", { name: ":hover" }))
    expect(color()).toContain("a:hover")
    up("a:hover")
    up("a:hover")
    up("a:hover")
    expect(color()).toContain("a:link")
    fireEvent.click(screen.getByRole("button", { name: "Pôvodné poradie" }))
    expect(color()).toContain("a:hover")
  })
})
