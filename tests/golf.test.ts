// @vitest-environment jsdom
import { describe, expect, it } from "vitest"

import { domTree } from "@/lib/css/dom-tree"
import { matchPaths, sameMatches } from "@/lib/css/golf"
import { handleUtilities } from "@/lib/sandbox/runtime/handlers/utilities"
import type { Reply } from "@/lib/sandbox/protocol"

const html = `<ul><li class="a">x</li><li>y</li></ul>`
const body = () => new DOMParser().parseFromString(html, "text/html").body

describe("selektorový golf", () => {
  it("cesty sa zhodujú so stromom prvkov", () => {
    const paths = matchPaths(body(), "li")!
    expect(paths).toEqual(domTree(html)[0].children.map((c) => c.path))
  })
  it("neplatný selektor dá null", () => {
    expect(matchPaths(body(), "li[")).toBeNull()
  })
  it("porovná množiny zhôd", () => {
    const goal = matchPaths(body(), ".a")!
    expect(sameMatches(matchPaths(body(), "ul li:first-child")!, goal)).toBe(true)
    expect(sameMatches(matchPaths(body(), "li")!, goal)).toBe(false)
  })
})

describe("správa utilities", () => {
  it("bez vrstvy utilities vráti prázdny text", () => {
    const sent: Reply[] = []
    handleUtilities({ type: "utilities", id: "1" }, (r) => sent.push(r))
    expect(sent).toEqual([{ type: "result", id: "1", css: "" }])
  })
})
