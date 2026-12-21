// Vytvorenie novej lekcie: nájde kapitolu, určí číslo a zapíše dva súbory, nič neprepíše.
import { existsSync, readdirSync, writeFileSync } from "node:fs"
import { join } from "node:path"

import { loadTs } from "../docs/load-ts.mjs"
import { mdxTemplate, STEPS_TEMPLATE } from "./templates.mjs"

const pad = (n) => String(n).padStart(2, "0")

/** Priečinok kapitoly podľa `02-css` alebo `css`. */
function findChapter(root, chapter, parseName) {
  const dirs = readdirSync(root).filter((d) => parseName(d))
  const found = dirs.find((d) => d === chapter || parseName(d).slug === chapter)
  if (!found) {
    throw new Error(`Kapitola „${chapter}“ v ${root} neexistuje (sú: ${dirs.join(", ") || "žiadne"}).`)
  }
  return join(root, found)
}

/** Z `11-animacie` alebo `animacie` urobí voľný názov `NN-slug`. */
function lessonName(dir, name, parseName) {
  const lessons = readdirSync(dir)
    .filter((f) => /\.(mdx|steps\.ts)$/.test(f))
    .map((f) => parseName(f.replace(/\.(mdx|steps\.ts)$/, "")))
    .filter(Boolean)
  const next = Math.max(0, ...lessons.map((l) => l.order)) + 1
  const full = /^\d+-/.test(name) ? name : `${pad(next)}-${name}`
  const parsed = parseName(full)
  if (!parsed) {
    throw new Error(`Neplatný názov „${name}“: povolené sú malé písmená bez diakritiky, číslice a pomlčky.`)
  }
  const clash = lessons.find((l) => l.order === parsed.order || l.slug === parsed.slug)
  if (clash) {
    throw new Error(`Lekcia ${pad(clash.order)}-${clash.slug} už má toto číslo alebo slug; nič sa neprepísalo.`)
  }
  return full
}

/** Vytvorí `NN-slug.mdx` a `NN-slug.steps.ts`; vráti ich cesty. */
export async function scaffoldLesson({ root, chapter, name, title }) {
  const { parseName } = await loadTs("lib/content/slug.ts")
  const dir = findChapter(root, chapter, parseName)
  const full = lessonName(dir, name, parseName)
  const files = [
    [join(dir, `${full}.mdx`), mdxTemplate(full, title)],
    [join(dir, `${full}.steps.ts`), STEPS_TEMPLATE],
  ]
  const taken = files.find(([path]) => existsSync(path))
  if (taken) throw new Error(`${taken[0]} už existuje; nič sa neprepísalo.`)
  for (const [path, text] of files) writeFileSync(path, text, { flag: "wx" })
  return files.map(([path]) => path)
}
