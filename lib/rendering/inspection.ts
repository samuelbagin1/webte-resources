import * as z from "zod/mini"

const nodeSchema = z.object({
  depth: z.number(),
  label: z.string(),
  display: z.optional(z.string()),
  box: z.boolean(),
})

/** Tvar odpovede na správu `inspect-rendering`. */
export const renderingInspectionSchema = z.object({
  nodes: z.array(nodeSchema),
  rules: z.array(z.string()),
  display: z.string(),
  visibility: z.string(),
  opacity: z.string(),
  background: z.string(),
  color: z.string(),
  text: z.string(),
  previewHeight: z.number(),
  padding: z.object({ top: z.number(), right: z.number(), bottom: z.number(), left: z.number() }),
  content: z.object({ w: z.number(), h: z.number() }),
  rect: z.object({ x: z.number(), y: z.number(), w: z.number(), h: z.number() }),
  tag: z.string(),
  role: z.nullable(z.string()),
  label: z.nullable(z.string()),
  expanded: z.nullable(z.string()),
  ariaHidden: z.boolean(),
  tabStop: z.boolean(),
  path: z.string(),
})

/** Snímka prvku, pravidiel a metrík z iframe. */
export type RenderingInspection = z.infer<typeof renderingInspectionSchema>
