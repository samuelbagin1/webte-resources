// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, expect, it } from "vitest"

import { FontUnits } from "@/components/learn/font-units"
import { LinkStatesTable } from "@/components/learn/link-states-table"

afterEach(cleanup)

it("posuvník prepočíta text aj všetky jednotky", () => {
  render(<FontUnits />)
  expect(screen.getByText("1.5rem")).toBeTruthy()
  expect(screen.getByText("text-2xl")).toBeTruthy()
  fireEvent.keyDown(screen.getByRole("slider"), { key: "ArrowRight" })
  expect(screen.getByTestId("font-sample").style.fontSize).toBe("25px")
  expect(screen.getByText("1.5625rem")).toBeTruthy()
  expect(screen.getByText("1.25em")).toBeTruthy()
  expect(screen.getByText("≈ text-2xl")).toBeTruthy()
})

it("každý stav má kód, odkaz a vysvetlenie", () => {
  const { container } = render(<LinkStatesTable />)
  expect(screen.getAllByRole("row")).toHaveLength(5)
  expect(screen.getAllByRole("link")).toHaveLength(4)
  const code = (row: string) =>
    container.querySelector(`[data-state-row="${row}"]`)?.textContent
  expect(code("hover")).toContain("a:hover { color: #0055ff; }")
  expect(code("hover")).toContain('<a class="hover:text-[#0055ff]">')
})
