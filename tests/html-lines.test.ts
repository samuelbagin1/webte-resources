import { describe, expect, it } from "vitest"

import { prvky } from "@/content/01-html/01-kostra.steps"
import { elementLinePaths } from "@/lib/scenario/html-lines"

describe("elementLinePaths", () => {
  it("riadok patrí najvnútornejšiemu prvku, v ktorom sa začína", () => {
    const lines = ["<ul>", "  <li>a</li>", "", "  <li>", "    text <b>b</b>", "  </li>", "</ul>"]
    const ul = "body > ul:nth-child(1)"
    const second = `${ul} > li:nth-child(2)`
    expect(elementLinePaths(lines)).toEqual([ul, `${ul} > li:nth-child(1)`, null, second, second, second, ul])
  })

  it("v celom dokumente ráta od body a head vynechá", () => {
    const { lines } = prvky.code.html
    const paths = elementLinePaths(lines)
    const at = (text: string) => paths[lines.findIndex((line) => line.trim().startsWith(text))]
    for (const text of ["<!DOCTYPE", "<html", "<head", "<title", "</html"]) expect(at(text), text).toBeNull()
    expect(at("<body")).toBe("body")
    expect(at("<nav")).toBe("body > nav:nth-child(2)")
    expect(at("<h2")).toBe("body > main:nth-child(3) > section:nth-child(2) > h2:nth-child(1)")
    expect(at("</main")).toBe("body > main:nth-child(3)")
  })
})
