import { describe, expect, it } from "vitest"

import { linkWinner, LVFHA, type LinkState } from "@/lib/css/link-states"
import { specificityParts } from "@/lib/css/specificity"

const win = (order: readonly LinkState[], ...on: LinkState[]) =>
  linkWinner(order, new Set(on))

describe("poradie stavov odkazu", () => {
  it("bez stavov platí link, navštívený visited", () => {
    expect(win(LVFHA)).toBe("link")
    expect(win(LVFHA, "visited")).toBe("visited")
  })
  it("vyhráva posledné zhodné pravidlo", () => {
    expect(win(LVFHA, "hover", "focus-visible")).toBe("hover")
    expect(win(LVFHA, "hover", "active")).toBe("active")
  })
  it("link za hover prebije hover", () => {
    expect(win(["hover", "link", "visited", "focus-visible", "active"], "hover")).toBe("link")
  })
})

describe("časti selektora pre kalkulačku", () => {
  it("každá časť má vlastnú váhu a súčet sedí", () => {
    expect(
      specificityParts("ul#menu > li.a:hover").filter((p) => p.text.trim() && p.text !== ">")
    ).toEqual([
      { text: "ul", value: [0, 0, 1] },
      { text: "#menu", value: [1, 0, 0] },
      { text: "li", value: [0, 0, 1] },
      { text: ".a", value: [0, 1, 0] },
      { text: ":hover", value: [0, 1, 0] },
    ])
  })
})
