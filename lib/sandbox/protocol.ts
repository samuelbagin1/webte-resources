import * as z from "zod/mini"

import { domCursorSchema, domRequests, domKeptSchema, domSnapshotSchema } from "../dom/schema"
import { renderingInspectionSchema } from "../rendering/inspection"

export { renderingInspectionSchema } from "../rendering/inspection"
export type { RenderingInspection } from "../rendering/inspection"
export { domCursorSchema, domSnapshotSchema } from "../dom/schema"
export { DOM_PROPERTIES } from "../dom/types"
export type { DomBlock, DomCursor, DomEventTrace, DomKept, DomLab, DomNode, DomSnapshot, DomValue } from "../dom/types"

/** Čo sledovať pri `patch-css` a `set-classes`: prvky podľa selektora a ich vypočítané vlastnosti. */
export const watchSchema = z.object({
  selector: z.string(),
  props: z.array(z.string()),
})
/** Selektor a vlastnosti, ktorých zmenu iframe hlási. */
export type Watch = z.infer<typeof watchSchema>

/** Jedno sledovanie alebo zoznam (pri úpravách viacerých pravidiel). */
const watchesSchema = z.union([watchSchema, z.array(watchSchema)])

/** Atribúty prvkov podľa cesty; `null` atribút odstráni. */
const attrsSchema = z.record(
  z.string(),
  z.record(z.string(), z.nullable(z.string()))
)
/** Atribúty, ktoré sa nastavia prvkom podľa cesty. */
export type Attrs = z.infer<typeof attrsSchema>

/** Jedna zmena hodnoty (vlastnosť pred a po). */
export const changeSchema = z.object({
  selector: z.string(),
  prop: z.string(),
  before: z.string(),
  after: z.string(),
  /** Pri zozname selektorov časti, ktoré zmenený prvok vyberajú. */
  label: z.optional(z.string()),
  /** Počet prvkov sledovania. */
  of: z.optional(z.number()),
  /** Poradie zmeneného prvku medzi nimi (od 1). */
  at: z.optional(z.number()),
})
/** Jedna zmena vlastnosti na jednom prvku. */
export type Change = z.infer<typeof changeSchema>

/** Štyri strany v px (poradie ako v CSS: top, right, bottom, left). */
export const sidesSchema = z.object({
  top: z.number(),
  right: z.number(),
  bottom: z.number(),
  left: z.number(),
})
/** Štyri strany boxu v px. */
export type Sides = z.infer<typeof sidesSchema>

/** Obdĺžnik v px vzhľadom na viewport iframe. */
export const rectSchema = z.object({
  x: z.number(),
  y: z.number(),
  w: z.number(),
  h: z.number(),
})
/** Obdĺžnik prvku v px. */
export type Rect = z.infer<typeof rectSchema>

/** Box metriky jedného prvku: veľkosť content boxu, hrúbky vrstiev a border-box obdĺžnik. */
export const boxSchema = z.object({
  content: z.object({ w: z.number(), h: z.number() }),
  padding: sidesSchema,
  border: sidesSchema,
  margin: sidesSchema,
  rect: rectSchema,
  /** Vypočítaná hodnota `box-sizing`. */
  sizing: z.string(),
  /** Vypočítané vlastnosti, ktoré si vyžiadalo `measure.props`. */
  styles: z.optional(z.record(z.string(), z.string())),
})
/** Box metriky jedného prvku. */
export type Box = z.infer<typeof boxSchema>

/** Druh zvýraznenia: cieľ zmeny alebo hover z kódu. */
export const toneSchema = z.enum(["target", "hover"])
/** Druh zvýraznenia v náhľade. */
export type Tone = z.infer<typeof toneSchema>

/** Správy rodič → iframe. Každá nesie `id` požiadavky. */
export const requestSchema = z.discriminatedUnion("type", [
  ...domRequests,
  /** Rodič zisťuje, či runtime už beží (iframe sa môže načítať skôr, než sa hydratuje React). */
  z.object({ type: z.literal("ping"), id: z.string() }),
  z.object({
    type: z.literal("render"),
    id: z.string(),
    html: z.string(),
    css: z.string(),
    tailwind: z.boolean(),
    /** Dôveryhodný skript lekcie, vykoná sa v čerstvom iframe po vložení HTML a CSS. */
    js: z.optional(z.string()),
  }),
  z.object({
    type: z.literal("patch-css"),
    id: z.string(),
    css: z.string(),
    watch: z.optional(watchesSchema),
    /** Zmeny sa rátajú voči tomuto stavu (CSS, resp. triedy), nie voči zobrazenému. */
    from: z.optional(z.string()),
    attrs: z.optional(attrsSchema),
    /** Atribúty stavu `from`. */
    fromAttrs: z.optional(attrsSchema),
  }),
  z.object({
    type: z.literal("set-classes"),
    id: z.string(),
    map: z.record(z.string(), z.string()),
    watch: z.optional(watchesSchema),
    /** Zmeny sa rátajú voči tomuto stavu (CSS, resp. triedy), nie voči zobrazenému. */
    from: z.optional(z.record(z.string(), z.string())),
    attrs: z.optional(attrsSchema),
    /** Atribúty stavu `from`. */
    fromAttrs: z.optional(attrsSchema),
  }),
  z.object({
    type: z.literal("highlight"),
    id: z.string(),
    selector: z.string(),
    tone: toneSchema,
    /** Trvanie v ms. V DOM scéne -1 zvýrazní zhodu až do zrušenia alebo nového prehratia. */
    ms: z.number(),
    dom: z.optional(z.boolean()),
  }),
  z.object({ type: z.literal("query"), id: z.string(), selector: z.string() }),
  /** Odčíta podstrom, pravidlá lekcie a metriky prvku pre ukážku vykresľovania. */
  z.object({ type: z.literal("inspect-rendering"), id: z.string(), selector: z.string() }),
  /** CSS, ktoré Tailwind vygeneroval pre triedy v dokumente (vrstva `utilities`). */
  z.object({ type: z.literal("utilities"), id: z.string() }),
  z.object({
    type: z.literal("measure"),
    id: z.string(),
    selector: z.string(),
    /** Vypočítané vlastnosti, ktoré pridať ku každému prvku. */
    props: z.optional(z.array(z.string())),
  }),
])
/** Správa rodič → iframe. */
export type Request = z.infer<typeof requestSchema>

/** Správy iframe → rodič. `result`, `changes` a `error` môžu odpovedať na požiadavku cez `id`. */
export const replySchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("ready") }),
  z.object({
    type: z.literal("result"),
    id: z.string(),
    /** Počet zhôd (`highlight`, `query`, `measure`). */
    count: z.optional(z.number()),
    /** Cesty zhodných prvkov (`query`). */
    paths: z.optional(z.array(z.string())),
    /** Box metriky zhodných prvkov (`measure`). */
    boxes: z.optional(z.array(boxSchema)),
    /** Vygenerované CSS (`utilities`). */
    css: z.optional(z.string()),
    /** Snímky aktuálneho a predchádzajúceho kroku DOM. */
    snapshot: z.optional(domSnapshotSchema),
    before: z.optional(domSnapshotSchema),
    cursor: z.optional(domCursorSchema),
    rendering: z.optional(renderingInspectionSchema),
  }),
  z.object({
    type: z.literal("changes"),
    id: z.string(),
    items: z.array(changeSchema),
  }),
  z.object({
    type: z.literal("error"),
    id: z.optional(z.string()),
    message: z.string(),
  }),
  /** Používateľ klikol na prvok v náhľade (stabilná CSS cesta). */
  z.object({ type: z.literal("click"), path: z.string() }),
  /** Potrebná šírka obsahu (min-content) a výška `<body>` v iframe, po zmene. */
  z.object({ type: z.literal("size"), w: z.number(), h: z.number() }),
  /** Zmena živého dokumentu po vykonaní kroku. */
  z.object({
    type: z.literal("mutation"), renderId: z.string(), tree: domSnapshotSchema,
    /** HTML prvkov, ktoré pribudli v kontajneri `keep`. */
    added: z.optional(domKeptSchema),
  }),
  /** Náhľad sa posunul (dokument alebo vnútorný prvok), polohy v prekrytí treba znova zmerať. */
  z.object({ type: z.literal("scroll") }),
])
/** Správa iframe → rodič. */
export type Reply = z.infer<typeof replySchema>

/** Odpoveď, ktorá uzatvára požiadavku (`result` alebo `changes`). */
export type Response = Extract<Reply, { type: "result" | "changes" }>

/** Správy iframe → rodič bez `id`, ktoré nie sú odpoveďou na požiadavku. */
export type SandboxEvent = Extract<Reply, { type: "ready" | "click" | "size" | "scroll" | "mutation" }>

/** Typ požiadavky bez `id` (`id` doplní most). */
export type RequestInput = Request extends infer R
  ? R extends Request
    ? Omit<R, "id">
    : never
  : never
