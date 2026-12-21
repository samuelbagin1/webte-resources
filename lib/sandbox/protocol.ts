import { z } from "zod"

/** Čo sledovať pri `patch-css`: prvky podľa selektora a ich vypočítané vlastnosti. */
export const watchSchema = z.object({
  selector: z.string(),
  props: z.array(z.string()),
})
export type Watch = z.infer<typeof watchSchema>

/** Jedna zmena hodnoty (vlastnosť pred a po). */
export const changeSchema = z.object({
  selector: z.string(),
  prop: z.string(),
  before: z.string(),
  after: z.string(),
})
export type Change = z.infer<typeof changeSchema>

/** Správy rodič → iframe. Každá nesie `id` požiadavky. */
export const requestSchema = z.discriminatedUnion("type", [
  /** Rodič zisťuje, či runtime už beží (iframe sa môže načítať skôr, než sa hydratuje React). */
  z.object({ type: z.literal("ping"), id: z.string() }),
  z.object({
    type: z.literal("render"),
    id: z.string(),
    html: z.string(),
    css: z.string(),
    tailwind: z.boolean(),
  }),
  z.object({
    type: z.literal("patch-css"),
    id: z.string(),
    css: z.string(),
    watch: watchSchema.optional(),
  }),
])
export type Request = z.infer<typeof requestSchema>

/** Správy iframe → rodič. `result`, `changes` a `error` môžu odpovedať na požiadavku cez `id`. */
export const replySchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("ready") }),
  z.object({ type: z.literal("result"), id: z.string() }),
  z.object({
    type: z.literal("changes"),
    id: z.string(),
    items: z.array(changeSchema),
  }),
  z.object({
    type: z.literal("error"),
    id: z.string().optional(),
    message: z.string(),
  }),
])
export type Reply = z.infer<typeof replySchema>

/** Odpoveď, ktorá uzatvára požiadavku (`result` alebo `changes`). */
export type Response = Extract<Reply, { type: "result" | "changes" }>

/** Typ požiadavky bez `id` (`id` doplní most). */
export type RequestInput = Request extends infer R
  ? R extends Request
    ? Omit<R, "id">
    : never
  : never
