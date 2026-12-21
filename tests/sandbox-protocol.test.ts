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
