/** Stavy vizualizérov sieťových scén: cesta požiadavky, blokovanie a hlavička Cookie. */

/** Stav cesty požiadavky `fetch` alebo `axios.get` po kroku, prípadne cez XHR. */
export interface FetchState {
  /** Čím sa požiadavka posiela; bez hodnoty cez `fetch`. */
  client?: "axios" | "jquery" | "xhr"
  /** `xhr.readyState`, iba pri `client: "xhr"`. */
  readyState?: number
  url: string
  /** Správa na sieti v tomto kroku. */
  wire: "none" | "request" | "headers" | "body" | "response"
  /** Stav Promise z `fetch` alebo `axios.get`. */
  promise: "none" | "pending" | "fulfilled" | "rejected"
  /** Stavový kód a text odpovede, ak prišli hlavičky. */
  status?: number
  statusText?: string
  body: "none" | "unread" | "reading" | "read"
  /** Začiatok tela ako text, kým z neho nie je objekt. */
  partial?: string
  /** Hodnota premennej `data` po splnení `res.json()`. */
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
