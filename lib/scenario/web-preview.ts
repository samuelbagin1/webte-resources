/** Zdrojové súbory náhľadu. HTML v `html` je telo dokumentu. */
export type WebPreviewFiles = {
  html: string
  css: string
  js: string
  /** Celé HTML pre záložku kódu. Bez neho záložka zobrazí iba telo. */
  document?: string
}

/** Zdrojové súbory scény Tri vrstvy a selektor na meranie reakcie v DOM. */
export type WebLayersDemo = WebPreviewFiles & {
  watch: { trigger: string; items: string }
}
