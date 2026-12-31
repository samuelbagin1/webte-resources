/** Uzol snímky. Identita je nezávislá od aktuálneho rodiča a poradia. */
export interface DomNode {
  id: string
  nodeType: number
  nodeName: string
  nodeValue: string | null
  parent: string | null
  index: number
  connected: boolean
  attrs: Record<string, string>
  path?: string
  implied?: boolean
  listeners?: number
}

/** Hodnota pomenovanej premennej alebo výrazu z ukážky. */
export interface DomValue {
  type: string
  text: string
  nodes: string[]
  length?: number
}

/** Vrstva odvodená z jedného prototypu. */
export interface DomLayer {
  name: string
  members: string[]
}

/** Záznam volania poslucháča vytvorený počas distribúcie udalosti. */
export interface DomEventTrace {
  revision: number
  type: string
  target: string
  clientX?: number
  /** Stlačená klávesa pri `keydown` a `keyup`. */
  key?: string
  detail?: string
  path: string[]
  visits: { currentTarget: string; phase: number; pathIndex: number }[]
}

/** Voliteľné možnosti interaktívnej DOM scény. */
export const DOM_LABS = ["prototype", "events", "event-object", "markup", "console"] as const
/** Doplnkové ovládanie DOM scény. */
export type DomLab = (typeof DOM_LABS)[number]

/** Skutočný stav dokumentu, referencií a výstupu kódu. */
export interface DomSnapshot {
  nodes: DomNode[]
  /** Uzly vybrané pre zvýraznenie parserového kroku. */
  focus?: string[]
  prototype?: { layers: DomLayer[]; active: string[]; revision: number }
  event?: DomEventTrace
  values: Record<string, DomValue>
  console: { level: string; args: string[]; line: number }[]
  /** Prvý výpis vytvorený v aktuálnom kroku. */
  consoleStart?: number
  error?: { name: string; message: string; line: number }
}

/** Kompletný úsek JavaScriptu a čítania v jeho lexikálnom rozsahu. */
export interface DomBlock {
  code: string
  after?: string
  displayLines?: number
  inspect: Record<string, string>
  focus?: string
}

/** Navigačné vlastnosti, ktoré môže vybrať študent. */
export const DOM_PROPERTIES = [
  "parentNode", "firstChild", "lastChild", "nextSibling", "previousSibling",
  "childNodes", "firstElementChild", "lastElementChild", "nextElementSibling",
  "previousElementSibling", "children",
] as const

/** Vlastnosť, ktorú navigátor DOM číta z uzla. */
export type DomProperty = (typeof DOM_PROPERTIES)[number]

/** Stav interaktívnej navigácie v dokumente. */
export interface DomCursor {
  id: string | null
  expression: string
  moves: number
  actions: DomProperty[]
  count: number
  reached: boolean
}

/** HTML detí, ktoré používateľ pridal na začiatok a na koniec prvku `keep`. */
export type DomKept = { start: string; end: string }
