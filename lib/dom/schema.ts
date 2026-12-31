import * as z from "zod/mini"

import { DOM_LABS, DOM_PROPERTIES } from "./types"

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
  listeners: z.optional(z.number()),
})

/** Strom, výstupy a výsledná výnimka lekcie. */
export const domSnapshotSchema = z.object({
  nodes: z.array(domNodeSchema),
  focus: z.optional(z.array(z.string())),
  prototype: z.optional(z.object({
    layers: z.array(z.object({ name: z.string(), members: z.array(z.string()) })),
    active: z.array(z.string()), revision: z.number(),
  })),
  event: z.optional(z.object({
    revision: z.number(), type: z.string(), target: z.string(), clientX: z.optional(z.number()), key: z.optional(z.string()), detail: z.optional(z.string()),
    path: z.array(z.string()),
    visits: z.array(z.object({ currentTarget: z.string(), phase: z.number(), pathIndex: z.number() })),
  })),
  values: z.record(z.string(), domValueSchema),
  console: z.array(z.object({ level: z.string(), args: z.array(z.string()), line: z.number() })),
  consoleStart: z.optional(z.number()),
  error: z.optional(z.object({ name: z.string(), message: z.string(), line: z.number() })),
})

/** Jeden vykonateľný úsek zdroja. */
export const domBlockSchema = z.object({
  code: z.string(),
  after: z.optional(z.string()),
  displayLines: z.optional(z.number()),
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

/** HTML detí, ktoré používateľ pridal na začiatok a na koniec prvku `keep`. */
export const domKeptSchema = z.object({ start: z.string(), end: z.string() })

/** Správy DOM scén vložené do protokolu sandboxu. */
export const domRequests = [
  z.object({
    type: z.literal("dom-render"), id: z.string(), html: z.string(),
    /** Prvok, ktorého pridané deti sa hlásia v `mutation.added`. */
    keep: z.optional(z.string()),
    /** HTML detí, ktoré sa po vykonaní blokov vložia na začiatok a na koniec prvku `keep`. */
    restore: z.optional(domKeptSchema),
    from: z.optional(z.string()), css: z.string(), blocks: z.array(domBlockSchema),
    implied: z.array(z.string()), fromImplied: z.array(z.string()),
    target: z.optional(z.string()),
    goal: z.optional(z.string()),
    lab: z.optional(z.enum(DOM_LABS)),
  }),
  z.object({
    type: z.literal("dom-navigate"), id: z.string(),
    property: z.enum([...DOM_PROPERTIES, "reset"]),
    index: z.optional(z.number()),
    renderId: z.string(),
  }),
  z.object({
    type: z.literal("dom-command"), id: z.string(), renderId: z.string(),
    source: z.string().check(z.maxLength(2048)),
  }),
] as const
