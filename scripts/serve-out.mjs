// Minimálny statický server pre `out/` (export Next.js s trailingSlash).
// Použitie: node scripts/serve-out.mjs [port]  (predvolene 4310)
// S NEXT_PUBLIC_BASE_PATH (rovnakým ako pri builde) servíruje web pod podadresárom,
// ako GitHub Pages; cesty mimo neho vrátia 404.
import { createServer } from "node:http"
import { readFile, stat } from "node:fs/promises"
import { extname, join, normalize, resolve } from "node:path"

const root = resolve("out")
const port = Number(process.argv[2] ?? process.env.PORT ?? 4310)
const base = (process.env.NEXT_PUBLIC_BASE_PATH ?? "").replace(/\/+$/, "")
const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json",
  ".txt": "text/plain; charset=utf-8",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".png": "image/png",
  ".xml": "application/xml",
}

async function fileFor(pathname) {
  if (base && !pathname.startsWith(`${base}/`)) return null
  const local = pathname.slice(base.length)
  const clean = normalize(decodeURIComponent(local)).replace(
    /^(\.\.[/\\])+/,
    ""
  )
  let path = join(root, clean)
  if (!path.startsWith(root)) return null
  const info = await stat(path).catch(() => null)
  if (info?.isDirectory()) path = join(path, "index.html")
  return (await stat(path).catch(() => null)) ? path : null
}

createServer(async (req, res) => {
  let path
  try {
    const { pathname } = new URL(req.url ?? "/", "http://localhost")
    path = await fileFor(pathname)
  } catch (error) {
    if (!(error instanceof TypeError || error instanceof URIError)) throw error
    res.writeHead(400).end("Bad request")
    return
  }
  const notFound = join(root, "404.html")
  const target = path ?? notFound
  const body = await readFile(target).catch(() => null)
  if (!body) {
    res.writeHead(404).end("Not found")
    return
  }
  res.writeHead(path ? 200 : 404, {
    "content-type": TYPES[extname(target)] ?? "application/octet-stream",
  })
  res.end(body)
}).listen(port, () => console.log(`out/ na http://localhost:${port}${base}/`))
