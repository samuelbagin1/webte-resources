import { describe, expect, it } from "vitest"

import { replySchema, requestSchema } from "@/lib/sandbox/protocol"

describe("protocol", () => {
  it("prijme platný render a patch-css", () => {
    expect(
      requestSchema.safeParse({
        type: "render",
        id: "1",
        html: "",
        css: "",
        tailwind: false,
      }).success
    ).toBe(true)
    expect(
      requestSchema.safeParse({
        type: "patch-css",
        id: "2",
        css: "",
        watch: { selector: "a", props: ["width"] },
      }).success
    ).toBe(true)
  })
  it("rozlišuje voliteľný zdroj skriptu od chybnej hodnoty", () => {
    const render = {
      type: "render",
      id: "1",
      html: "",
      css: "",
      tailwind: false,
    }
    expect(requestSchema.safeParse({ ...render, js: "void 0" }).success).toBe(
      true
    )
    expect(requestSchema.safeParse({ ...render, js: true }).success).toBe(false)
  })
  it("odmietne správu bez id alebo s neznámym typom", () => {
    expect(
      requestSchema.safeParse({
        type: "render",
        html: "",
        css: "",
        tailwind: false,
      }).success
    ).toBe(false)
    expect(requestSchema.safeParse({ type: "nope", id: "1" }).success).toBe(
      false
    )
  })
  it("validuje odpovede", () => {
    expect(replySchema.safeParse({ type: "ready" }).success).toBe(true)
    expect(
      replySchema.safeParse({
        type: "changes",
        id: "1",
        items: [{ selector: "a", prop: "width", before: "1px", after: "2px" }],
      }).success
    ).toBe(true)
    expect(
      replySchema.safeParse({
        type: "changes",
        id: "1",
        items: [{ prop: "x" }],
      }).success
    ).toBe(false)
  })
})

describe("protocol ping", () => {
  it("prijme ping", () => {
    expect(requestSchema.safeParse({ type: "ping", id: "1" }).success).toBe(
      true
    )
  })
})

describe("protocol nové správy", () => {
  const ok = (m: unknown) => requestSchema.safeParse(m).success
  it("prijme set-classes, highlight, query a measure", () => {
    expect(ok({ type: "set-classes", id: "1", map: { a: "p-5" } })).toBe(true)
    expect(
      ok({
        type: "set-classes",
        id: "1",
        map: {},
        watch: { selector: "a", props: ["width"] },
      })
    ).toBe(true)
    expect(
      ok({ type: "highlight", id: "1", selector: "a", tone: "hover", ms: 0 })
    ).toBe(true)
    expect(ok({ type: "query", id: "1", selector: "a" })).toBe(true)
    expect(ok({ type: "measure", id: "1", selector: "a" })).toBe(true)
  })
  it("odmietne chybné nové správy", () => {
    expect(ok({ type: "set-classes", id: "1", map: { a: 1 } })).toBe(false)
    expect(
      ok({ type: "highlight", id: "1", selector: "a", tone: "x", ms: 1 })
    ).toBe(false)
    expect(ok({ type: "query", id: "1" })).toBe(false)
    expect(ok({ type: "measure", selector: "a" })).toBe(false)
  })
  it("validuje odpovede result s count, paths a boxes", () => {
    const sides = { top: 1, right: 2, bottom: 3, left: 4 }
    const box = {
      content: { w: 1, h: 1 },
      padding: sides,
      border: sides,
      margin: sides,
      rect: { x: 0, y: 0, w: 1, h: 1 },
      sizing: "border-box",
    }
    const ok = (m: unknown) => replySchema.safeParse(m).success
    expect(ok({ type: "result", id: "1", count: 2, paths: ["body"] })).toBe(
      true
    )
    expect(ok({ type: "result", id: "1", boxes: [box] })).toBe(true)
    expect(ok({ type: "result", id: "1", boxes: [{ content: 1 }] })).toBe(false)
  })
  it("validuje click a size", () => {
    const ok = (m: unknown) => replySchema.safeParse(m).success
    expect(ok({ type: "click", path: "body > div:nth-child(1)" })).toBe(true)
    expect(ok({ type: "size", w: 1, h: 2 })).toBe(true)
    expect(ok({ type: "size", w: "1", h: 2 })).toBe(false)
    expect(ok({ type: "click" })).toBe(false)
  })
})
