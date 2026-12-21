// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest"

import { ChangeLog } from "@/components/learn/change-log"
import { Explain } from "@/components/learn/explain"
import { Predict } from "@/components/learn/predict"
import { Quiz, quizScore } from "@/components/learn/quiz"
import { SceneResult } from "@/components/learn/scene-result"

beforeAll(() => {
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as never
})
afterEach(cleanup)

const row = {
  selector: ".karta",
  prop: "width",
  label: "šírka",
  count: 1,
  before: "200px",
  after: "240px",
}

describe("ChangeLog", () => {
  it("ukáže riadky, +N ďalšie a math", () => {
    render(<ChangeLog rows={[row]} more={2} math="200 + 40 = 240" />)
    expect(screen.getByText(".karta")).toBeTruthy()
    expect(screen.getByText("200px")).toBeTruthy()
    expect(screen.getByText("240px")).toBeTruthy()
    expect(screen.getByText("+2 ďalšie")).toBeTruthy()
    expect(screen.getByText("200 + 40 = 240")).toBeTruthy()
  })
  it("pri viacerých prvkoch pridá počet k selektoru", () => {
    render(<ChangeLog rows={[{ ...row, selector: "td", count: 4 }]} />)
    expect(screen.getByText("td (4×)")).toBeTruthy()
  })
  it("prázdny stav: Bez viditeľnej zmeny", () => {
    render(<ChangeLog rows={[]} isEmpty />)
    expect(screen.getByText("Bez viditeľnej zmeny")).toBeTruthy()
  })
})

describe("Explain", () => {
  it("vykreslí tučné a kód, HTML nevloží", () => {
    const { container } = render(
      <Explain text={'**šírka** je `width` <img src=x onerror="alert(1)">'} />
    )
    expect(container.querySelector("strong")?.textContent).toBe("šírka")
    expect(container.querySelector("code")?.textContent).toBe("width")
    expect(container.querySelector("img")).toBeNull()
    expect(container.textContent).toContain("<img src=x")
  })
})

const predict = { question: "Čo bude?", options: ["A", "B"], answer: 1 }

describe("Predict", () => {
  it("Ukáž odpoveď je neaktívne bez voľby, potom odhalí a zavolá onResolve", () => {
    const onResolve = vi.fn()
    render(<Predict predict={predict} onResolve={onResolve} />)
    const button = screen.getByRole("button", { name: "Ukáž odpoveď" })
    expect((button as HTMLButtonElement).disabled).toBe(true)
    fireEvent.click(screen.getByText("A"))
    fireEvent.click(button)
    expect(onResolve).toHaveBeenCalledWith({ skipped: false, correct: false })
    expect(screen.getByText("Nesprávne")).toBeTruthy()
    expect(screen.getByText("Správna odpoveď: B")).toBeTruthy()
  })
  it("Preskočiť odhalí bez tipu", () => {
    const onResolve = vi.fn()
    render(<Predict predict={predict} onResolve={onResolve} />)
    fireEvent.click(screen.getByRole("button", { name: "Preskočiť" }))
    expect(onResolve).toHaveBeenCalledWith({ skipped: true, correct: false })
  })
})

describe("SceneResult: bránenie výsledku", () => {
  const step = { id: "x", title: "X", explain: "Vysvetlenie", predict }
  const base = {
    preview: <div>náhľad</div>,
    step,
    resolved: false,
    onResolve: () => {},
    changes: { rows: [row], more: 0, isEmpty: false },
    error: null,
  }
  it("kým sa neodpovie, nie je panel zmien ani vysvetlenie", () => {
    render(<SceneResult {...base} gated />)
    expect(screen.queryByText("Čo sa zmenilo")).toBeNull()
    expect(screen.queryByText("Vysvetlenie")).toBeNull()
    expect(screen.getByText("Čo bude?")).toBeTruthy()
  })
  it("po odhalení sa ukážu", () => {
    render(<SceneResult {...base} gated={false} resolved />)
    expect(screen.getByText("Čo sa zmenilo")).toBeTruthy()
    expect(screen.getByText("Vysvetlenie")).toBeTruthy()
  })
})

const questions = [
  { question: "Q1", options: ["a", "b"], answer: 0 },
  { question: "Q2", options: ["c", "d"], answer: 1 },
  { question: "Q3", options: ["e", "f"], answer: 0 },
]

describe("Quiz", () => {
  it("quizScore počíta správne odpovede", () => {
    expect(quizScore(questions, [0, 0, null])).toBe(1)
  })
  it("po všetkých otázkach ukáže skóre a retry ho vynuluje", () => {
    render(<Quiz id="t" questions={questions} />)
    const picks = ["a", "c", "e"]
    picks.forEach((text, i) => {
      fireEvent.click(screen.getByText(text))
      fireEvent.click(
        screen.getAllByRole("button", { name: "Skontrolovať" })[0]
      )
      expect(i).toBeGreaterThanOrEqual(0)
    })
    expect(screen.getByText("Skóre: 2 z 3")).toBeTruthy()
    fireEvent.click(screen.getByRole("button", { name: "Skúsiť znova" }))
    expect(screen.queryByText(/Skóre/)).toBeNull()
    expect(
      screen.getAllByRole("button", { name: "Skontrolovať" })
    ).toHaveLength(3)
  })
})

describe("inline kód a tučné písmo v Predict a Quiz", () => {
  const question = {
    question: "Čo vyberie `td` **naraz**?",
    options: ["`th` bunky", "nič"],
    answer: 0,
    explain: "Pravidlo `td` platí.",
  }
  const codes = (el: HTMLElement) =>
    [...el.querySelectorAll("code")].map((c) => c.textContent)

  it("Predict", () => {
    const { container } = render(
      <Predict predict={question} resolved onResolve={() => {}} />
    )
    expect(container.textContent).not.toContain("`")
    // Vyhodnotená predpoveď je kompaktná: otázka a správna odpoveď, bez volieb.
    expect(codes(container)).toEqual(["td", "th"])
    expect(container.querySelector("strong")?.textContent).toBe("naraz")
    expect(screen.queryByRole("radiogroup")).toBeNull()
  })

  it("Quiz", () => {
    const { container } = render(<Quiz id="k" questions={[question]} />)
    fireEvent.click(screen.getByRole("radio", { name: /th bunky/ }))
    fireEvent.click(screen.getByRole("button", { name: "Skontrolovať" }))
    expect(container.textContent).not.toContain("`")
    expect(codes(container)).toEqual(["td", "th", "td"])
  })
})
