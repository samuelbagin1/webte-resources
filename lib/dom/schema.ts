import * as z from "zod/mini"

import { DOM_PROPERTIES } from "./types"

const strings = z.record(z.string(), z.string())

/** Serializovaná hodnota výrazu. */
export const domValueSchema = z.object({
  type: z.string(),
  text: z.string(),
  nodes: z.array(z.string()),
  length: z.optional(z.number()),
})

/** Serializovaný uzol. */
export const domNodeSchema = z.object({
  id: z.string(),
  nodeType: z.number(),
  nodeName: z.string(),
  nodeValue: z.nullable(z.string()),
  parent: z.nullable(z.string()),
  index: z.number(),
  connected: z.boolean(),
  attrs: strings,
  path: z.optional(z.string()),
  implied: z.optional(z.boolean()),
})

/** Strom, výstupy a výsledná výnimka lekcie. */
export const domSnapshotSchema = z.object({
  nodes: z.array(domNodeSchema),
  focus: z.optional(z.array(z.string())),
  values: z.record(z.string(), domValueSchema),
  console: z.array(z.object({ level: z.string(), args: z.array(z.string()), line: z.number() })),
  error: z.optional(z.object({ name: z.string(), message: z.string(), line: z.number() })),
})

/** Jeden vykonateľný úsek zdroja. */
export const domBlockSchema = z.object({
  code: z.string(),
  inspect: strings,
  focus: z.optional(z.string()),
})

/** Poloha navigátora a dostupné operácie pre aktuálny uzol. */
export const domCursorSchema = z.object({
  id: z.nullable(z.string()),
  expression: z.string(),
  moves: z.number(),
  actions: z.array(z.enum(DOM_PROPERTIES)),
  count: z.number(),
  reached: z.boolean(),
})

/** Správy DOM scén vložené do protokolu sandboxu. */
export const domRequests = [
  z.object({
    type: z.literal("dom-render"), id: z.string(), html: z.string(),
    from: z.optional(z.string()), css: z.string(), blocks: z.array(domBlockSchema),
    implied: z.array(z.string()), fromImplied: z.array(z.string()),
    target: z.optional(z.string()),
    goal: z.optional(z.string()),
  }),
  z.object({
    type: z.literal("dom-navigate"), id: z.string(),
    property: z.enum([...DOM_PROPERTIES, "reset"]),
    index: z.optional(z.number()),
    renderId: z.string(),
  }),
] as const
