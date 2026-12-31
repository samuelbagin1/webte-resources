// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"

import { BoxModel } from "@/components/learn/box/box-model"
import { BoxOverlay } from "@/components/learn/box/box-overlay"
import { SelectorLens } from "@/components/learn/selector/selector-lens"
import { SpecificityBoard } from "@/components/learn/specificity/specificity-board"
import { BOX_LAYERS } from "@/lib/css/box-model"

import { boxModelFixtures } from "../fixtures/visualizers/box-model"
import { selectorLensFixtures } from "../fixtures/visualizers/selector-lens"
import { specificityFixtures } from "../fixtures/visualizers/specificity"

afterEach(cleanup)

const collapse = boxModelFixtures[2].props

describe("BoxModel a BoxOverlay", () => {
  it("vypíše výpočet, kolaps a porovnanie box-sizing", () => {
    const onToggle = vi.fn()
    const { container } = render(
      <BoxModel
        {...collapse}
        selected={0}
        onSelect={() => {}}
        visible={BOX_LAYERS}
        onToggle={onToggle}
      />
    )
    expect(container.textContent).toContain("5 + 20 + 200 + 20 + 5 = 250 px")
    expect(container.textContent).toContain("max(16, 16), nie 16 + 16")
    expect(screen.getByRole("img").getAttribute("aria-label")).toContain(
      "padding 20 20 20 20"
    )
    expect(container.querySelector("tr[aria-current]")?.textContent).toContain(
      "content-box (teraz)"
    )
    fireEvent.click(screen.getByRole("button", { name: "margin" }))
    expect(onToggle).toHaveBeenCalledWith("margin")
  })
  it("kreslí iba zapnuté vrstvy, skryté pre čítače", () => {
    const { container } = render(
      <BoxOverlay boxes={collapse.boxes} selected={0} visible={["padding"]} />
    )
    expect(container.querySelectorAll("path")).toHaveLength(2)
    expect(container.querySelector('[data-layer="margin"]')).toBeNull()
    expect(container.firstElementChild?.getAttribute("aria-hidden")).toBe(
      "true"
    )
  })
})

describe("SelectorLens", () => {
  it("ukáže počet, očísluje zhody a vysvetlí vybranú", () => {
    const onSelect = vi.fn()
    const { container } = render(
      <SelectorLens {...selectorLensFixtures[0].props} onSelect={onSelect} />
    )
    expect(container.textContent).toContain("3 zhody")
    expect(container.textContent).toContain("medzera: potomok")
    const matches = screen.getAllByRole("button", { name: /zhoda:/ })
    expect(matches).toHaveLength(3)
    fireEvent.click(matches[2])
    expect(onSelect).toHaveBeenCalledWith(
      selectorLensFixtures[0].props.matches[2].path
    )
  })
  it("pri dedení ukáže šípku a pôvod hodnoty", () => {
    const { props } = selectorLensFixtures[1]
    const path = props.matches[0].path
    const { container } = render(
      <SelectorLens {...props} onSelect={() => {}} inherited={{ prop: "color", paths: [path] }} />
    )
    expect(container.querySelectorAll("[data-arrow]")).toHaveLength(1)
    expect(screen.getByRole("button", { name: /hodnota od ul\.menu/ }).dataset.node).toBe(path)
    expect(container.textContent).toContain("prevzal color")
  })
  it("bez zhody ukáže 0 zhôd", () => {
    const { container } = render(
      <SelectorLens {...selectorLensFixtures[2].props} onSelect={() => {}} />
    )
    expect(container.textContent).toContain("0 zhôd")
    expect(screen.queryByRole("button")).toBeNull()
  })
})

describe("SpecificityBoard", () => {
  const winner = (c: HTMLElement) =>
    c.querySelector("[data-winner]")?.textContent ?? ""

  it("zmena poradia zmení víťaza a porazený je prečiarknutý", () => {
    const { container } = render(
      <SpecificityBoard {...specificityFixtures[1].props} />
    )
    expect(winner(container)).toContain(".nadpis")
    fireEvent.click(
      screen.getByRole("button", { name: "Posunúť .nadpis v kóde vyššie" })
    )
    expect(winner(container)).toContain(".title")
    expect(container.querySelector(".line-through")?.textContent).toContain(
      "teal"
    )
  })
  it("!important vyhráva nad inline", () => {
    const { container } = render(
      <SpecificityBoard {...specificityFixtures[2].props} />
    )
    expect(winner(container)).toContain("purple !important")
  })
})
