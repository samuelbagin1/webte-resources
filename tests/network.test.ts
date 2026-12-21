import { describe, expect, it } from "vitest"

import { cesta, stranka } from "@/content/00-uvod/01-ako-funguje-web.steps"
import { getContentTree } from "@/lib/content"
import { bodyBytes, httpLines } from "@/lib/network/http"
import {
  networkAt,
  validateNetwork,
  type NetworkExchange,
} from "@/lib/network/trace"
import { networkScenario } from "@/lib/scenario/network"

import { exchangeFixture, networkFixture } from "./fixtures/visualizers/network"

describe("pevný sieťový záznam", () => {
  it("odlišuje čakanie, príchod hlavičiek, priebeh tela a koniec", () => {
    expect(networkAt(networkFixture, 19)).toEqual([])
    expect(networkAt(networkFixture, 20)[0]).toMatchObject({
      phase: "waiting",
      waiting: 0,
    })
    expect(networkAt(networkFixture, 119)[0]).toMatchObject({
      phase: "waiting",
      waiting: 99,
      status: undefined,
    })
    expect(networkAt(networkFixture, 120)[0]).toMatchObject({
      phase: "downloading",
      downloading: 0,
      status: 200,
    })
    expect(networkAt(networkFixture, 160)[0]).toMatchObject({
      phase: "downloading",
      waiting: 100,
      downloading: 40,
    })
    expect(networkAt(networkFixture, 200)[0]).toMatchObject({
      phase: "complete",
      waiting: 100,
      downloading: 80,
    })
  })

  it("odlišuje HTTP 404 od chyby bez odpovede", () => {
    const failed: NetworkExchange = {
      id: "offline",
      start: 5,
      wait: 50,
      request: exchangeFixture.request,
      failure: "Bez spojenia",
    }
    expect(networkAt([failed], 54)[0].phase).toBe("waiting")
    expect(networkAt([failed], 55)[0]).toMatchObject({
      phase: "failed",
      failure: "Bez spojenia",
      status: undefined,
    })
    expect(networkAt(networkFixture, 180)[1]).toMatchObject({
      phase: "complete",
      status: 404,
    })
  })

  it("overí časovanie, jedinečnosť a odkazy na zdroje", () => {
    const dependent = {
      ...exchangeFixture,
      id: "other",
      start: 150,
      dependency: { from: "data", at: 140, reason: "Nájdené pri čítaní" },
    }
    expect(() => validateNetwork([exchangeFixture, dependent])).not.toThrow()
    expect(() =>
      validateNetwork([exchangeFixture, { ...dependent, start: 130 }])
    ).toThrow(/závislosť/)
    expect(() =>
      validateNetwork([
        exchangeFixture,
        { ...dependent, dependency: { ...dependent.dependency, at: 119 } },
      ])
    ).toThrow(/závislosť/)
    expect(() =>
      validateNetwork([
        exchangeFixture,
        {
          ...dependent,
          dependency: { ...dependent.dependency, from: "unknown" },
        },
      ])
    ).toThrow(/závislosť/)
    expect(() => validateNetwork([exchangeFixture, exchangeFixture])).toThrow(
      /Duplicitné/
    )
    expect(() => validateNetwork([{ ...exchangeFixture, wait: -1 }])).toThrow(
      /časovanie/
    )
  })
})

describe("lekcia Ako funguje web", () => {
  it("zaradí Úvod na začiatok navigácie", () => {
    const [chapter] = getContentTree()
    expect(chapter).toMatchObject({
      order: 0,
      slug: "uvod",
      title: "Úvod",
      icon: "globe",
    })
    expect(chapter.lessons[0]).toMatchObject({
      order: 1,
      slug: "ako-funguje-web",
      lecture: [1],
    })
  })

  it("má šesť krokov a závislé požiadavky sa časovo prekrývajú", () => {
    expect(cesta.timings.map((rows) => rows.length)).toEqual([0, 1, 1, 3, 3, 3])
    const [html, css, js] = cesta.timings[4]
    expect(html.phase).toBe("complete")
    expect(css.dependency?.path).toBe("/index.html")
    expect(js.dependency?.path).toBe("/index.html")
    expect(css.start).toBeLessThan(js.start)
    expect(css.start + css.waiting + css.downloading).toBeGreaterThan(js.start)
  })

  it("uvádza úplné správy HTTP a správny počet UTF-8 bajtov", () => {
    const [html] = cesta.exchanges
    expect(httpLines(html, "request")).toEqual([
      "GET /index.html HTTP/1.1",
      "Host: example.com",
      "Accept: text/html",
      "",
    ])
    const lines = httpLines(html, "response")
    expect(lines.slice(0, 4)).toEqual([
      "HTTP/1.1 200 OK",
      "Content-Type: text/html; charset=utf-8",
      `Content-Length: ${bodyBytes(stranka.document)}`,
      "",
    ])
    expect(lines.slice(4).join("\n")).toBe(stranka.document)
    expect(bodyBytes("ú")).toBe(2)
    expect(cesta.code.focusAt[3].map((i) => cesta.code.lines[i])).toContain(
      '  <script src="app.js" defer></script>'
    )
  })

  it("odmietne neplatný rozsah predpovede a správu z budúcnosti", () => {
    const first = cesta.steps[0]
    expect(() =>
      networkScenario({
        ...cesta,
        steps: [
          {
            ...first,
            predict: { question: "Čo?", options: ["a", "b"], answer: 2 },
          },
        ],
      })
    ).toThrow(/mimo možností/)
    expect(() =>
      networkScenario({
        ...cesta,
        steps: [
          { ...first, packets: [{ exchange: "html", part: "response" }] },
        ],
      })
    ).toThrow(/nie je dostupná/)
  })
})
