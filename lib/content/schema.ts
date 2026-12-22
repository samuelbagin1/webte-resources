import { z } from "zod"

import type { ChapterMeta, LessonMeta } from "./types"

/** Tvar frontmatteru lekcie. */
export const lessonSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
  lecture: z.array(z.number()).optional(),
  slides: z.string().optional(),
  icon: z.string().optional(),
  tags: z.array(z.string()).optional(),
  minutes: z.number().positive().optional(),
  level: z.enum(["zaklad", "stredne", "pokrocile"]).optional(),
  draft: z.boolean().optional(),
})

/** Tvar `_meta.json` kapitoly. */
export const chapterSchema = z.object({
  title: z.string().min(1).optional(),
  icon: z.string().optional(),
  description: z.string().optional(),
  color: z.string().optional(),
})

function formatIssues(path: string, error: z.ZodError): string {
  const issues = error.issues
    .map((i) => `${i.path.join(".") || "(koreň)"}: ${i.message}`)
    .join("; ")
  return `${path}: neplatný frontmatter (${issues})`
}

/**
 * Overí frontmatter lekcie. Pri chybe vyhodí výnimku, ktorej správa
 * začína cestou k súboru.
 */
export function parseLessonMeta(data: unknown, path: string): LessonMeta {
  const result = lessonSchema.safeParse(data)
  if (!result.success) throw new Error(formatIssues(path, result.error))
  return result.data
}

/**
 * Overí `_meta.json` kapitoly. Pri chybe vyhodí výnimku s cestou k súboru.
 */
export function parseChapterMeta(data: unknown, path: string): ChapterMeta {
  const result = chapterSchema.safeParse(data)
  if (!result.success) throw new Error(formatIssues(path, result.error))
  return result.data
}
