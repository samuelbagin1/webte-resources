import type { Bridge } from "./bridge"
import type {
  Attrs,
  Box,
  Change,
  Response,
  SandboxEvent,
  Tone,
  Watch,
} from "./protocol"

/** Voľby `patchCss` a `setClasses`. */
export type ApplyOptions<T> = {
  /** Stav, voči ktorému sa rátajú zmeny. */
  from?: T
  /** Atribúty prvkov podľa cesty. */
  attrs?: Attrs
  /** Atribúty stavu `from`. */
  fromAttrs?: Attrs
}

/** Typované volania nad mostom: každá metóda vráti presne to, čo daná správa odpovedá. */
export type SandboxClient = {
  /** Úplný reset dokumentu. */
  render(
    html: string,
    css: string,
    tailwind: boolean,
    js?: string
  ): Promise<void>
  /** Výmena `<style id="lesson">`; so `watch` vráti zmeny, inak prázdne pole. */
  patchCss(
    css: string,
    watch?: Watch | Watch[],
    options?: ApplyOptions<string>
  ): Promise<Change[]>
  /** Nahradí triedy prvkov podľa mapy selektor → triedy; so `watch` vráti zmeny. */
  setClasses(
    map: Record<string, string>,
    watch?: Watch | Watch[],
    options?: ApplyOptions<Record<string, string>>
  ): Promise<Change[]>
  /** Zvýrazní prvky na `ms` (0 = zruší); vráti počet zhôd. */
  highlight(selector: string, tone: Tone, ms: number): Promise<number>
  /** Počet zhôd a ich cesty; neplatný selektor odmietne s chybou. */
  query(selector: string): Promise<{ count: number; paths: string[] }>
  /** Box metriky každej zhody. */
  measure(selector: string, props?: readonly string[]): Promise<Box[]>
  /** Pravidlá, ktoré Tailwind vygeneroval pre triedy v dokumente. */
  utilities(): Promise<string>
  /** Odber nepožadovaných správ (`ready`, `click`, `size`). */
  on(listener: (event: SandboxEvent) => void): () => void
}

const changesOf = (r: Response): Change[] =>
  r.type === "changes" ? r.items : []

function resultOf(r: Response) {
  if (r.type !== "result") throw new Error("Neočakávaná odpoveď iframe")
  return r
}

/** Obalí most typovanými pomocníkmi (`render`, `patchCss`, `setClasses`, `highlight`, `query`, `measure`). */
export function createClient(bridge: Bridge): SandboxClient {
  return {
    async render(html, css, tailwind, js) {
      await bridge.request({ type: "render", html, css, tailwind, js })
    },
    async patchCss(css, watch, options) {
      return changesOf(
        await bridge.request({ type: "patch-css", css, watch, ...options })
      )
    },
    async setClasses(map, watch, options) {
      return changesOf(
        await bridge.request({ type: "set-classes", map, watch, ...options })
      )
    },
    async highlight(selector, tone, ms) {
      const r = resultOf(
        await bridge.request({ type: "highlight", selector, tone, ms })
      )
      return r.count ?? 0
    },
    async query(selector) {
      const r = resultOf(await bridge.request({ type: "query", selector }))
      return { count: r.count ?? 0, paths: r.paths ?? [] }
    },
    async measure(selector, props) {
      const r = resultOf(
        await bridge.request({
          type: "measure",
          selector,
          props: props && [...props],
        })
      )
      return r.boxes ?? []
    },
    async utilities() {
      const r = resultOf(await bridge.request({ type: "utilities" }))
      return r.css ?? ""
    },
    on: (listener) => bridge.subscribe(listener),
  }
}
