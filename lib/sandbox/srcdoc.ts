import { asset } from "../asset"

/**
 * Zloží dokument pre `iframe.srcdoc`: prázdnu kostru so skriptmi z `public/vendor/`.
 * Tailwind sa načíta pred runtime-om, aby bol pripravený skôr, než príde prvý `render`.
 *
 * @param options.tailwind Či načítať prehliadačový build Tailwindu.
 */
export function buildSrcdoc(options: { tailwind: boolean; dom?: { key: string; doctype: boolean } }): string {
  const tailwind = options.tailwind
    ? `<script src="${asset("/vendor/tailwind-browser.js")}"></script>`
    : ""
  const doctype = options.dom?.doctype === false ? "" : "<!doctype html>"
  const dom = options.dom ? ' data-dom=""' : ""
  const key = options.dom ? `<!--dom-${options.dom.key}-->` : ""
  return `${doctype}${key}<html><head><meta charset="utf-8">${tailwind}<script${dom} src="${asset("/vendor/sandbox-runtime.js")}"></script></head><body></body></html>`
}
