/** Stavy vizualizérov sieťových scén: cesta požiadavky, blokovanie a hlavička Cookie. */

/** Stav cesty požiadavky `fetch` po kroku. */
export interface FetchState {
  url: string
  /** Správa na sieti v tomto kroku. */
  wire: "none" | "request" | "headers" | "body"
  /** Stav Promise z `fetch`. */
  promise: "none" | "pending" | "fulfilled" | "rejected"
  /** Stavový kód a text odpovede, ak prišli hlavičky. */
  status?: number
  statusText?: string
  body: "none" | "unread" | "reading" | "read"
  /** Prijaté časti tela zo štyroch. */
  chunks: number
  /** Sparsované dáta, kým nie sú vykreslené do stránky. */
  data?: unknown
  /** Texty položiek zoznamu v stránke. */
  items?: string[]
  error?: string
}

/** Stav pred prvým krokom. */
export const emptyFetch = (url: string): FetchState => ({
  url,
  wire: "none",
  promise: "none",
  body: "none",
  chunks: 0,
})

/** Čas v modeli a variant, ktorý krok opisuje. */
export interface BlockingState {
  side: "sync" | "async"
  /** Milisekundy od odoslania požiadavky. */
  now: number
}

/** Stav simulácie toho, čo prehliadač pošle serveru. */
export interface EchoState {
  /** Hodnoty uložené v prehliadači. */
  stored: boolean
  request?: {
    url: string
    /** Hodnota hlavičky `Cookie`; bez nej sa hlavička neposiela. */
    cookie?: string
    /** Telo, ktoré do požiadavky vložil kód. */
    body?: string
  }
}
