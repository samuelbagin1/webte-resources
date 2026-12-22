// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, expect, it, vi } from "vitest"

import { DomTree } from "@/components/learn/dom-tree/dom-tree"
import { domTreeFixture } from "@/tests/fixtures/visualizers/dom"

afterEach(cleanup)

it("prepne graf klávesnicou a zrozumiteľne označí uzly bez farby", async () => {
  const user = userEvent.setup()
  const select = vi.fn()
  render(<DomTree snapshot={domTreeFixture} current="p" changed={["hr"]} onSelect={select} />)
  const graph = screen.getByRole("button", { name: /^Graf$/ })
  graph.focus()
  await user.keyboard("{Enter}")
  expect(graph.getAttribute("aria-pressed")).toBe("true")
  const current = screen.getByRole("button", { name: /<p>.*aktuálny uzol/ })
  current.focus()
  await user.keyboard("{Enter}")
  expect(select).toHaveBeenCalledWith(expect.objectContaining({ id: "p" }))
  expect(current.getAttribute("aria-current")).toBe("true")
  expect(screen.getAllByText(/pridal parser/)).toHaveLength(2)
  expect(screen.getByText("text · biele znaky")).toBeTruthy()
  expect(within(screen.getByRole("region", { name: "Mimo stromu" })).getByText("prvok · zmena")).toBeTruthy()
})
