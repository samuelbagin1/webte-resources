import { asset } from "../asset"

/**
 * Zloží dokument pre `iframe.srcdoc`: prázdnu kostru so skriptmi z `public/vendor/`.
 * Tailwind sa načíta pred runtime-om, aby bol pripravený skôr, než príde prvý `render`.
 *
 * @param options.tailwind Či načítať prehliadačový build Tailwindu.
 */
export function buildSrcdoc(options: { tailwind: boolean }): string {
  const tailwind = options.tailwind
    ? `<script src="${asset("/vendor/tailwind-browser.js")}"></script>`
    : ""
  return `<!doctype html><html><head><meta charset="utf-8">${tailwind}<script src="${asset("/vendor/sandbox-runtime.js")}"></script></head><body></body></html>`
}
