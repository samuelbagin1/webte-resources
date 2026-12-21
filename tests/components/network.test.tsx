// @vitest-environment jsdom
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react"
import { afterEach, expect, it, vi } from "vitest"

import { NetworkWire } from "@/components/learn/network/network-wire"
import { WaterfallView } from "@/components/learn/network/waterfall-view"
import {
  networkFixture,
  waterfallFixture,
} from "../fixtures/visualizers/network"

afterEach(cleanup)

it("paket označuje smer a stav aj textom a hlási výber", () => {
  const packet = {
    exchange: "missing",
    part: "response",
    detail: "Not Found",
  } as const
  const select = vi.fn()
  render(
    <NetworkWire
      exchanges={networkFixture}
      packets={[packet]}
      onSelect={select}
      selected={packet}
    />
  )
  const button = screen.getByRole("button", {
    name: /Odpoveď zo servera do prehliadača.*GET \/api\/missing.json · 404/,
  })
  expect(button.getAttribute("aria-pressed")).toBe("true")
  fireEvent.click(button)
  expect(select).toHaveBeenCalledWith(packet)
})

it("časová os sprístupní presné časy aj stav bez odčítania z pruhov", () => {
  render(<WaterfallView timings={waterfallFixture} end={200} />)
  const chart = screen.getByRole("treegrid", { name: "Časová os požiadaviek" })
  const rows = within(chart).getAllByRole("rowheader")
  expect(rows[0].textContent).toContain(
    "Sťahuje sa · 20–180 ms · čakanie 100 ms · sťahovanie 60 ms"
  )
  expect(rows[1].textContent).toContain("404")
  expect(rows[1].textContent).toContain("Dokončená")
})
