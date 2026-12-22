// Kontrola odkazov v statickom exporte: každá interná adresa v HTML, CSS a llms súboroch
// musí ležať pod podadresárom webu a viesť na existujúci súbor (kotva na existujúce id).
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs"
import { join, relative, sep } from "node:path"

const ORIGIN = "http://export.invalid"
const TAG = /<(?:a|area|link|script|img|iframe|source|video|audio)\b(?:[^>"']|"[^"]*"|'[^']*')*>/gi
const ATTRIBUTE = /\s(?:href|src|poster)="([^"]*)"/gi

/** Adresy z atribútov značiek; obsah skriptov sa neprehľadáva. */
function htmlUrls(text) {
  const markup = text.replace(/(<script\b[^>]*>)[\s\S]*?<\/script>/gi, "$1")
  return (markup.match(TAG) ?? []).flatMap((tag) =>
    [...tag.matchAll(ATTRIBUTE)].map((match) => match[1].replaceAll("&amp;", "&"))
  )
}

/** Adresy z `url(...)` v štýloch. */
const cssUrls = (text) => [...text.matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/g)].map((m) => m[1])

/** Ciele Markdown odkazov v `llms.txt` a `llms-full.txt`. */
const textUrls = (text) => [...text.matchAll(/\]\((\/[^)\s]*)\)/g)].map((m) => m[1])

const READERS = { ".html": htmlUrls, ".css": cssUrls, ".txt": textUrls }

/** Súbory, ktorých obsah sa kontroluje, s funkciou na vytiahnutie adries. */
function sources(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) return sources(path)
    const extension = name.slice(name.lastIndexOf("."))
    const isText = extension !== ".txt" || name.startsWith("llms")
    return READERS[extension] && isText ? [{ path, urls: READERS[extension] }] : []
  })
}

/** Súbor v exporte, ktorý by server vrátil pre cestu (priečinok znamená `index.html`). */
function fileFor(root, pathname) {
  const path = join(root, decodeURIComponent(pathname))
  if (!existsSync(path)) return null
  if (!statSync(path).isDirectory()) return path
  const index = join(path, "index.html")
  return existsSync(index) ? index : null
}

/** Kotvy krokov vytvára prehrávač až v prehliadači, preto sa v HTML nehľadajú. */
function hasAnchor(file, hash) {
  if (!hash || hash.startsWith("#krok-") || !file.endsWith(".html")) return true
  const id = decodeURIComponent(hash.slice(1))
  return readFileSync(file, "utf8").includes(`id="${id}"`)
}

/** Popis chyby jednej adresy, alebo `null`. */
function problem(url, page, { root, base }) {
  if (!url || /^([a-z][a-z0-9+.-]*:|\/\/)/i.test(url)) return null
  const target = new URL(url, `${ORIGIN}${page}`)
  if (!target.pathname.startsWith(`${base}/`)) return `mimo podadresára ${base}`
  const file = fileFor(root, target.pathname.slice(base.length))
  if (!file) return "súbor neexistuje"
  return hasAnchor(file, target.hash) ? null : "kotva neexistuje"
}

/**
 * Prejde export a vráti počet skontrolovaných súborov a adries a zoznam chýb.
 * `basePath` je rovnaký ako pri builde (prázdny = koreň).
 */
export function checkExport(root, basePath = "") {
  const context = { root, base: basePath.replace(/\/+$/, "") }
  const files = sources(root)
  const errors = []
  let urls = 0
  for (const { path, urls: read } of files) {
    const name = relative(root, path).split(sep).join("/")
    const page = `${context.base}/${name.replace(/index\.html$/, "")}`
    for (const url of read(readFileSync(path, "utf8"))) {
      urls += 1
      const found = problem(url, page, context)
      if (found) errors.push(`${name}: „${url}“: ${found}`)
    }
  }
  return { files: files.length, urls, errors }
}
