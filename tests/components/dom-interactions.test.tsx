// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest"
import { cleanup, render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import React from "react"
import { afterEach, expect, it } from "vitest"

import { EventObject } from "@/components/learn/event-path/event-object"
import { EventPath } from "@/components/learn/event-path/event-path"
import { LayerStack } from "@/components/learn/layer-stack/layer-stack"
import { OrderQuiz } from "@/components/learn/order-quiz/order-quiz"
import { eventPathFixture, layerStackFixture, orderQuizFixture } from "@/tests/fixtures/visualizers/dom-interactions"

afterEach(cleanup)

it("priradí členy k zobrazeným vrstvám", () => {
  render(<LayerStack {...layerStackFixture} />)
  const rows = screen.getAllByRole("listitem")
  expect(rows[3]).toHaveTextContent("HTMLElementclick()")
  expect(rows[4]).toHaveTextContent("HTMLButtonElementdisabled")
})

it("poskytne textovú alternatívu poradia, tiché vonkajšie stupne spojí a ukáže hodnoty udalosti", () => {
  render(<><EventPath {...eventPathFixture} /><EventObject event={eventPathFixture.event!} /></>)
  const path = screen.getByRole("region", { name: "Cesta udalosti" })
  expect(within(path).getAllByRole("listitem").map((row) => row.textContent?.match(/\d\. \p{L}+/u)?.[0]))
    .toEqual(["1. Zachytávanie", "2. Cieľ", "3. Bublanie"])
  expect(screen.getByRole("region", { name: "Objekt udalosti" })).toHaveTextContent("target<button>")
  expect(path).toHaveTextContent("window › #document › <html> › <body>")
})

it("zmení poradie klávesnicou a overí odpoveď", async () => {
  const user = userEvent.setup()
  render(<OrderQuiz {...orderQuizFixture} />)
  const bubble = screen.getByRole("button", { name: "Bublanie" })
  bubble.focus()
  await user.keyboard(" {End} ")
  const list = screen.getByRole("list", { name: "Poradie fáz" })
  expect(within(list).getAllByRole("button").map((button) => button.textContent)).toEqual(["Zachytávanie", "Cieľ", "Bublanie"])
  await user.click(screen.getByRole("button", { name: "Skontroluj poradie" }))
  expect(screen.getByText("Správne.", { exact: true })).toBeVisible()
  // UI SDK po sekunde vráti riadenú hodnotu, ktorú rodič nepotvrdil. Poradie musí ostať.
  await new Promise((resolve) => setTimeout(resolve, 1200))
  expect(within(list).getAllByRole("button").map((button) => button.textContent)).toEqual(["Zachytávanie", "Cieľ", "Bublanie"])
  expect(screen.getByText("Správne.", { exact: true })).toBeVisible()
})
