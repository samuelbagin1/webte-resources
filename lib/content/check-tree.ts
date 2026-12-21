/** Kontrola súborov v `content/`: názvy, duplicitné čísla a slugy, frontmatter. */

import { readFileSync, readdirSync } from "node:fs"
import { join } from "node:path"

import matter from "gray-matter"

import { parseChapterMeta, parseLessonMeta } from "./schema"
import { parseName } from "./slug"

/** Nájdené lekcie (cesty k `.mdx`) a chyby štruktúry. */
export interface TreeCheck {
  lessons: string[]
  errors: string[]
}

/** Zachytí výnimku kontroly ako text chyby. */
function attempt(path: string, errors: string[], check: () => void): void {
  try {
    check()
  } catch (e) {
    const message = (e as Error).message
    errors.push(message.startsWith(path) ? message : `${path}: ${message}`)
  }
}

/** Rovnaké číslo alebo slug dvoch položiek dá nejasné poradie, resp. rovnakú adresu. */
function duplicates(dir: string, names: string[]): string[] {
  const errors: string[] = []
  const seen = new Map<string, string>()
  for (const name of names) {
    const { order, slug } = parseName(name)!
    const keys = [
      `číslo ${String(order).padStart(2, "0")}`,
      `slug „${slug}“`,
    ]
    for (const key of keys) {
      const other = seen.get(key)
      if (other) errors.push(`${dir}: ${key} majú ${other} aj ${name}`)
      else seen.set(key, name)
    }
  }
  return errors
}

/** Rozdelí položky na platné `NN-slug` a chyby; `_` sa ignoruje. */
function named(dir: string, names: string[], errors: string[]): string[] {
  const visible = names.filter((n) => !n.startsWith("_")).sort()
  for (const name of visible.filter((n) => !parseName(n))) {
    errors.push(
      `${join(dir, name)}: názov nemá tvar NN-slug, web ho ticho ignoruje`
    )
  }
  return visible.filter((n) => parseName(n))
}

function checkMeta(path: string, errors: string[]): void {
  attempt(path, errors, () =>
    parseChapterMeta(JSON.parse(readFileSync(path, "utf8")), path)
  )
}

function checkChapter(dir: string, result: TreeCheck): void {
  const names = readdirSync(dir)
  if (names.includes("_meta.json")) {
    checkMeta(join(dir, "_meta.json"), result.errors)
  }
  const mdx = names.filter((n) => n.endsWith(".mdx"))
  const lessons = named(dir, mdx, result.errors)
  result.errors.push(...duplicates(dir, lessons))
  for (const file of lessons) {
    const path = join(dir, file)
    result.lessons.push(path)
    attempt(path, result.errors, () =>
      parseLessonMeta(matter(readFileSync(path, "utf8")).data, path)
    )
  }
}

/** Skontroluje celý strom v `root` vrátane konceptov (`draft`). */
export function checkTree(root: string): TreeCheck {
  const result: TreeCheck = { lessons: [], errors: [] }
  const dirs = readdirSync(root, { withFileTypes: true })
    .filter((e) => e.isDirectory())
    .map((e) => e.name)
  const chapters = named(root, dirs, result.errors)
  result.errors.push(...duplicates(root, chapters))
  for (const chapter of chapters) checkChapter(join(root, chapter), result)
  return result
}
