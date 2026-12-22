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
}

/** Hodnota pomenovanej premennej alebo výrazu z ukážky. */
export interface DomValue {
  type: string
  text: string
  nodes: string[]
  length?: number
}

/** Skutočný stav dokumentu, referencií a výstupu kódu. */
export interface DomSnapshot {
  nodes: DomNode[]
  /** Uzly vybrané pre zvýraznenie parserového kroku. */
  focus?: string[]
  values: Record<string, DomValue>
  console: { level: string; args: string[]; line: number }[]
  error?: { name: string; message: string; line: number }
}

/** Kompletný úsek JavaScriptu a čítania v jeho lexikálnom rozsahu. */
export interface DomBlock {
  code: string
  inspect: Record<string, string>
  focus?: string
}

/** Navigačné vlastnosti, ktoré môže vybrať študent. */
export const DOM_PROPERTIES = [
  "parentNode", "firstChild", "lastChild", "nextSibling", "previousSibling",
  "childNodes", "firstElementChild", "lastElementChild", "nextElementSibling",
  "previousElementSibling", "children",
] as const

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
