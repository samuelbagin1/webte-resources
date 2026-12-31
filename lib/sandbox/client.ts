import { DOM_RENDER_TIMEOUT_MS, type Bridge } from "./bridge"
import type {
  Attrs,
  Box,
  Change,
  DomCursor,
  DomSnapshot,
  RenderingInspection,
  RequestInput,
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
  /** Prehrá DOM scénu a vráti snímky s identifikátorom prehratia. */
  domRender(input: Omit<Extract<RequestInput, { type: "dom-render" }>, "type">): Promise<{
    id: string; before: DomSnapshot; snapshot: DomSnapshot; cursor: DomCursor
  }>
  /** Vykoná jeden podporovaný príkaz mini konzoly. */
  domCommand(input: { renderId: string; source: string }): Promise<void>
  /** Posun kurzora v konkrétnom prehratí. */
  domNavigate(input: Omit<Extract<RequestInput, { type: "dom-navigate" }>, "type">): Promise<DomCursor | undefined>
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
  highlight(selector: string, tone: Tone, ms: number, dom?: boolean): Promise<number>
  /** Počet zhôd a ich cesty; neplatný selektor odmietne s chybou. */
  query(selector: string): Promise<{ count: number; paths: string[] }>
  /** Box metriky každej zhody. */
  measure(selector: string, props?: readonly string[]): Promise<Box[]>
  /** Pravidlá, ktoré Tailwind vygeneroval pre triedy v dokumente. */
  utilities(): Promise<string>
  /** Snímka prvku a pravidiel pre názornú ukážku vykresľovania. */
  inspectRendering(selector: string): Promise<RenderingInspection>
  /** Odber nepožadovaných správ (`ready`, `click`, `size`, `scroll`, `mutation`). */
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
    async domRender(input) {
      const r = resultOf(await bridge.request({ ...input, type: "dom-render" }, DOM_RENDER_TIMEOUT_MS))
      if (!r.snapshot || !r.before || !r.cursor) throw new Error("Chýba snímka DOM")
      return { id: r.id, before: r.before, snapshot: r.snapshot, cursor: r.cursor }
    },
    async domCommand(input) {
      resultOf(await bridge.request({ ...input, type: "dom-command" }))
    },
    async domNavigate(input) {
      return resultOf(await bridge.request({ ...input, type: "dom-navigate" })).cursor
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
    async highlight(selector, tone, ms, dom) {
      const r = resultOf(
        await bridge.request({ type: "highlight", selector, tone, ms, dom })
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
    async inspectRendering(selector) {
      const { rendering } = resultOf(await bridge.request({ type: "inspect-rendering", selector }))
      if (!rendering) throw new Error("Chýba snímka vykresľovania")
      return rendering
    },
    on: (listener) => bridge.subscribe(listener),
  }
}
