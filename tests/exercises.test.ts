import { readFileSync, readdirSync } from "node:fs"
import { join } from "node:path"

import { describe, expect, it } from "vitest"

import { exercises } from "@/components/mdx/exercises"

const lessons = readdirSync("content", { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .flatMap(({ name }) => readdirSync(join("content", name)).filter((file) => file.endsWith(".mdx")).map((file) => join("content", name, file)))

describe("cvičenia v lekciách", () => {
  it("web ich nevykreslí", () => {
    for (const [name, render] of Object.entries(exercises)) expect(render(), name).toBeNull()
  })

  it("každá lekcia má v súbore svoj kvíz", () => {
    expect(lessons.length).toBeGreaterThan(15)
    for (const file of lessons) expect(readFileSync(file, "utf8"), file).toContain("<Quiz id=")
  })

  it("každá značka, ktorú označovanie vysvetlení pozná ako cvičenie, je skrytá", () => {
    const source = readFileSync("lib/content/mark-explanations.mjs", "utf8")
    const names = /EXERCISES = new Set\(\[(.*?)\]\)/.exec(source)![1].match(/\w+/g)!
    expect(Object.keys(exercises).sort()).toEqual(names.sort())
  })
})
