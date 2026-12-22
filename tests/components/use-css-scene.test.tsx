// @vitest-environment jsdom
import { renderHook, waitFor } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"

import { useCssScene } from "@/components/learn/use-css-scene"
import type { SandboxClient } from "@/lib/sandbox/client"
import { cssScenario } from "@/lib/scenario/css"

const scenario = cssScenario({
  html: `<div class="karta">Obsah</div>`,
  watch: { selector: ".karta", props: ["width", "padding"] },
  steps: [
    {
      id: "sirka",
      title: "Šírka",
      explain: "x",
      css: ".karta { width: 200px; }",
      tw: { ".karta": "w-[200px]" },
    },
    {
      id: "padding",
      title: "Padding",
      explain: "y",
      css: ".karta { padding: 20px; }",
      tw: { ".karta": "p-5" },
    },
  ],
})

function mockClient() {
  const calls: string[] = []
  const client: SandboxClient = {
    domRender: vi.fn(),
    domNavigate: vi.fn(),
    domCommand: vi.fn(),
    render: vi.fn(async () => void calls.push("render")),
    patchCss: vi.fn(async (css) => {
      calls.push("patch")
      return css.includes("padding")
        ? [
            {
              selector: ".karta",
              prop: "padding-top",
              before: "0px",
              after: "20px",
            },
          ]
        : []
    }),
    setClasses: vi.fn(async () => {
      calls.push("classes")
      return []
    }),
    highlight: vi.fn(async () => {
      calls.push("highlight")
      return 1
    }),
    query: vi.fn(),
    measure: vi.fn(),
    utilities: vi.fn(async () => ""),
    inspectRendering: vi.fn(),
    on: () => () => {},
  }
  return { client, calls }
}

const opts = { scenario, ready: true, aimMs: 0, tailwind: false }

describe("useCssScene", () => {
  it("krok: najprv zacieli, potom patchne kumulatívne CSS a vyrobí riadky", async () => {
    const { client, calls } = mockClient()
    const { result } = renderHook(() =>
      useCssScene({ ...opts, client, step: 1 })
    )
    await waitFor(() => expect(result.current.changes).not.toBeNull())
    expect(calls).toEqual(["render", "highlight", "patch"])
    expect(client.highlight).toHaveBeenCalledWith(".karta", "target", 400)
    const css = vi.mocked(client.patchCss).mock.calls[0][0]
    expect(css).toContain("width: 200px")
    expect(css).toContain("padding: 20px")
    expect(result.current.changes?.rows[0]).toMatchObject({
      selector: ".karta",
      prop: "padding-top",
      before: "0px",
      after: "20px",
    })
  })

  it("spätný krok prepočíta kumulatívny stav", async () => {
    const { client } = mockClient()
    const { result, rerender } = renderHook(
      ({ step }) => useCssScene({ ...opts, client, step }),
      { initialProps: { step: 1 } }
    )
    await waitFor(() => expect(result.current.changes).not.toBeNull())
    rerender({ step: 0 })
    // Najprv stav pred prvým krokom (bez merania), potom meraný krok 0.
    await waitFor(() =>
      expect(vi.mocked(client.patchCss).mock.calls.length).toBe(3)
    )
    const css = vi.mocked(client.patchCss).mock.calls[2][0]
    expect(css).toContain("width: 200px")
    expect(css).not.toContain("padding")
    expect(client.render).toHaveBeenCalledTimes(1)
  })

  it("režim Tailwind volá setClasses s pôvodnými triedami", async () => {
    const { client } = mockClient()
    const { result } = renderHook(() =>
      useCssScene({ ...opts, client, tailwind: true, step: 0 })
    )
    await waitFor(() => expect(result.current.changes).not.toBeNull())
    expect(client.patchCss).not.toHaveBeenCalled()
    expect(client.render).toHaveBeenCalledWith(scenario.html, "", true)
    const last = vi.mocked(client.setClasses).mock.calls.at(-1)!
    expect(last[0]).toEqual({ "body > div:nth-child(1)": "karta w-[200px]" })
  })

  it("nový iframe (zmena generation) vykreslí scénu znova", async () => {
    const { client } = mockClient()
    const { result, rerender } = renderHook(
      ({ generation }) => useCssScene({ ...opts, client, step: 0, generation }),
      { initialProps: { generation: 1 } }
    )
    await waitFor(() => expect(result.current.changes).not.toBeNull())
    rerender({ generation: 2 })
    await waitFor(() => expect(client.render).toHaveBeenCalledTimes(2))
  })

  it("gated: náhľad ostane pred zmenou a nič sa neaplikuje", async () => {
    const { client } = mockClient()
    renderHook(() => useCssScene({ ...opts, client, step: 0, gated: true }))
    await waitFor(() => expect(client.render).toHaveBeenCalled())
    expect(client.patchCss).not.toHaveBeenCalled()
    expect(client.highlight).not.toHaveBeenCalled()
  })

  it("neprichystaný iframe nevolá nič", () => {
    const { client } = mockClient()
    renderHook(() => useCssScene({ ...opts, client, ready: false, step: 0 }))
    expect(client.render).not.toHaveBeenCalled()
  })

  it("skok aj návrat: zmeny sa merajú voči kroku N−1, nie voči zobrazenému stavu", async () => {
    const { client } = mockClient()
    let shown = ""
    const measured: { before: string; after: string }[] = []
    vi.mocked(client.patchCss).mockImplementation(async (css, watch) => {
      if (watch) measured.push({ before: shown, after: css })
      shown = css
      return []
    })
    vi.mocked(client.render).mockImplementation(async (_html, css) => {
      shown = css
    })
    const { rerender } = renderHook(
      ({ step }) => useCssScene({ ...opts, client, step }),
      { initialProps: { step: 1 } }
    )
    await waitFor(() => expect(measured).toHaveLength(1))
    rerender({ step: 0 })
    await waitFor(() => expect(measured).toHaveLength(2))
    rerender({ step: 1 })
    await waitFor(() => expect(measured).toHaveLength(3))
    for (const { before, after } of [measured[0], measured[2]]) {
      expect(after).toContain("padding")
      expect(before).toContain("width: 200px")
      expect(before).not.toContain("padding")
    }
    expect(measured[1].after).toContain("width: 200px")
    expect(measured[1].before).not.toContain("width")
  })

  it("po zmene kroku sa neukazujú riadky predchádzajúceho kroku", async () => {
    const { client } = mockClient()
    const { result, rerender } = renderHook(
      ({ step }) => useCssScene({ ...opts, client, aimMs: 50, step }),
      { initialProps: { step: 1 } }
    )
    await waitFor(() => expect(result.current.changes).not.toBeNull())
    rerender({ step: 0 })
    expect(result.current.changes).toBeNull()
  })
})

describe("useCssScene s úpravami", () => {
  const override = {
    css: ".karta {\n  width: 90px;\n}",
    classes: {},
    watch: [{ selector: ".karta", props: ["width"] }],
  }

  it("ráta zmeny voči stavu kroku a po zrušení ho obnoví", async () => {
    const { client } = mockClient()
    vi.mocked(client.patchCss).mockImplementation(async (_css, _watch, extra) =>
      extra?.from
        ? [{ selector: ".karta", prop: "width", before: "200px", after: "90px" }]
        : []
    )
    type Props = { override: typeof override | null }
    const { result, rerender } = renderHook(
      (p: Props) => useCssScene({ ...opts, client, step: 0, ...p }),
      { initialProps: { override: null } as Props }
    )
    await waitFor(() => expect(result.current.changes).not.toBeNull())
    rerender({ override })
    await waitFor(() => expect(result.current.edited).not.toBeNull())
    expect(result.current.edited!.rows[0]).toMatchObject({ after: "90px" })
    const calls = vi.mocked(client.patchCss).mock.calls
    const [css, , extra] = calls.at(-1)!
    expect(css).toContain("90px")
    expect(extra?.from).toContain("200px")
    rerender({ override: null })
    await waitFor(() => expect(calls.at(-1)![0]).toContain("200px"))
    expect(result.current.edited).toBeNull()
  })
})
