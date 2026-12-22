/** Glosár `content/_glossary.json`: schéma, načítanie a kontrola odkazov. */

import { existsSync, readFileSync } from "node:fs"
import { join } from "node:path"

import { z } from "zod"

import type { LoadModule } from "./check-lesson"
import { loadContent } from "./load"
import { scanContent } from "./scan"
import { lessonScenes } from "./scenes"
import { buildTree } from "./tree"

/** Súbor glosára v koreni obsahu. */
export const GLOSSARY_FILE = "_glossary.json"

/** Bodka, otáznik alebo výkričník, za ktorým začína ďalšia veta. */
const SECOND_SENTENCE = /[.!?]\s+\p{Lu}/u

/** Tvar jednej položky `content/_glossary.json`. */
export const glossaryEntrySchema = z.strictObject({
  term: z.string().min(1),
  definition: z
    .string()
    .min(10)
    .max(240)
    .refine((text) => text.endsWith("."), "definícia sa končí bodkou")
    .refine((text) => !SECOND_SENTENCE.test(text), "definícia je jedna veta"),
  lesson: z.string().regex(/^[a-z0-9-]+\/[a-z0-9-]+$/, "tvar kapitola/lekcia"),
  step: z.string().regex(/^#krok-[a-z0-9-]+-\d+$/, "tvar #krok-scena-n").optional(),
})

/** Celý glosár: položky s neopakovaným pojmom. */
export const glossarySchema = z
  .array(glossaryEntrySchema)
  .refine(
    (list) => new Set(list.map((e) => e.term.toLocaleLowerCase("sk"))).size === list.length,
    "pojmy sa nesmú opakovať"
  )

/** Jeden pojem glosára. */
export type GlossaryEntry = z.infer<typeof glossaryEntrySchema>

/** Overí obsah glosára; pri chybe vyhodí výnimku s cestou. */
export function parseGlossary(data: unknown, path: string): GlossaryEntry[] {
  const result = glossarySchema.safeParse(data)
  if (result.success) return result.data
  const issues = result.error.issues.map((i) => `${i.path.join(".") || "(koreň)"}: ${i.message}`)
  throw new Error(`${path}: neplatný glosár (${issues.join("; ")})`)
}

/** Načíta glosár z `root`, zoradený podľa slovenskej abecedy; bez súboru je prázdny. */
export function loadGlossary(root: string): GlossaryEntry[] {
  const path = join(root, GLOSSARY_FILE)
  if (!existsSync(path)) return []
  const entries = parseGlossary(JSON.parse(readFileSync(path, "utf8")), path)
  const collator = new Intl.Collator("sk")
  return entries.sort((a, b) => collator.compare(a.term, b.term))
}

/** Hashe krokov lekcie podľa `kapitola/lekcia` (bez konceptov). */
async function stepHashes(root: string, load: LoadModule) {
  const hashes = new Map<string, () => Promise<Set<string>>>()
  for (const chapter of buildTree(loadContent(root, scanContent(root)), false)) {
    for (const lesson of chapter.lessons) {
      hashes.set(`${chapter.slug}/${lesson.slug}`, async () => {
        const scenes = await lessonScenes(join(root, lesson.dir, lesson.file), load)
        return new Set(scenes.flatMap((s) => s.steps.map((step) => step.hash)))
      })
    }
  }
  return hashes
}

/** Vráti chyby glosára: schéma, neexistujúca lekcia alebo krok. */
export async function checkGlossary(root: string, load: LoadModule): Promise<string[]> {
  const errors: string[] = []
  try {
    const entries = loadGlossary(root)
    if (!entries.length) return errors
    const lessons = await stepHashes(root, load)
    for (const { term, lesson, step } of entries) {
      const hashes = lessons.get(lesson)
      if (!hashes) errors.push(`${GLOSSARY_FILE}: „${term}“: lekcia „${lesson}“ neexistuje`)
      else if (step && !(await hashes()).has(step)) {
        errors.push(`${GLOSSARY_FILE}: „${term}“: krok „${step}“ v lekcii „${lesson}“ neexistuje`)
      }
    }
  } catch (error) {
    errors.push((error as Error).message)
  }
  return errors
}
