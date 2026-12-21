import { readFileSync, readdirSync } from "node:fs"
import { join } from "node:path"

import { describe, expect, it } from "vitest"

import { findBraceLinks } from "@/lib/content/links"

const ROOT = join(process.cwd(), "content")

describe("odkazy v lekciách", () => {
  it("findBraceLinks nájde {výraz} v cieli Markdown odkazu aj v href reťazci", () => {
    expect(
      findBraceLinks(
        '[a]({adresa}) [b](https://x.sk/%7Bx%7D) <a href="/{y}">y</a>'
      )
    ).toEqual(["{adresa}", "https://x.sk/%7Bx%7D", "/{y}"])
  })

  it("ignoruje kód a platné odkazy vrátane href={premenna}", () => {
    expect(
      findBraceLinks(
        "`[a]({b})`\n```md\n[a]({b})\n```\n[ok](https://x.sk) <a href={u}>u</a>"
      )
    ).toEqual([])
  })

  it("žiadna lekcia v content/ nemá odkaz so zloženou zátvorkou", () => {
    const bad = readdirSync(ROOT, { recursive: true, encoding: "utf8" })
      .filter((f) => f.endsWith(".mdx"))
      .flatMap((f) =>
        findBraceLinks(readFileSync(join(ROOT, f), "utf8")).map(
          (href) => `${f}: ${href}`
        )
      )
    expect(bad).toEqual([])
  })
})
