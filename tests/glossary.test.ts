import { readFileSync } from "node:fs"
import { join } from "node:path"

import { describe, expect, it } from "vitest"

import { getContentTree, getGlossary } from "@/lib/content"
import { filterByQuery, termAnchor, termHref } from "@/lib/content/nav"

const terms = getGlossary().map((entry) => entry.term)

describe("glosár na stránke", () => {
  it("kotvy sú stabilné, bez diakritiky a jedinečné", () => {
    expect(termAnchor("zlučovanie marginov")).toBe("pojem-zlucovanie-marginov")
    expect(termHref("nth-child")).toBe("/glosar/#pojem-nth-child")
    expect(new Set(terms.map(termAnchor)).size).toBe(terms.length)
  })

  it("poradie je podľa slovenskej abecedy", () => {
    expect(terms).toEqual([...terms].sort(new Intl.Collator("sk").compare))
  })

  it("filter nerozlišuje diakritiku a veľkosť písmen", () => {
    expect(filterByQuery(terms, "SPECIFICITA", (t) => t)).toEqual(["špecificita"])
    expect(filterByQuery(terms, "  ", (t) => t)).toEqual(terms)
  })

  it("každý <Term> v lekciách je z iného pojmu kapitoly a existuje v glosári", () => {
    const entries = new Map(getGlossary().map((entry) => [entry.term, entry]))
    let used = 0
    for (const chapter of getContentTree()) {
      for (const lesson of chapter.lessons) {
        const source = readFileSync(join(process.cwd(), "content", lesson.dir, lesson.file), "utf8")
        for (const [, attr, text] of source.matchAll(/<Term(?: term="([^"]+)")?>([^<]+)<\/Term>/g)) {
          const entry = entries.get(attr ?? text)
          expect(entry, `${lesson.file}: ${attr ?? text}`).toBeDefined()
          expect(entry!.lesson.split("/")[0]).not.toBe(chapter.slug)
          used++
        }
      }
    }
    expect(used).toBeGreaterThan(0)
  })
})
