import { createHash } from "node:crypto"
import { readFileSync } from "node:fs"
import { join } from "node:path"

import createMDX from "@next/mdx"
import type { NextConfig } from "next"

const basePath = process.env.NEXT_PUBLIC_BASE_PATH || undefined

const nextConfig: NextConfig = {
  output: "export",
  images: { unoptimized: true },
  trailingSlash: true,
  basePath,
  pageExtensions: ["ts", "tsx", "md", "mdx"],
}

const explanations = join(process.cwd(), "lib/content/mark-explanations.mjs")
// Turbopack zmenu súboru pluginu nesleduje; odtlačok v parametroch zneplatní uložený výstup lekcií.
const version = createHash("sha256").update(readFileSync(explanations)).digest("hex")

// Pluginy sú reťazce (balík alebo absolútna cesta) so serializovateľnými parametrami (požiadavka Turbopacku).
const withMDX = createMDX({
  options: {
    remarkPlugins: ["remark-frontmatter", ["remark-mdx-frontmatter", { name: "frontmatter" }]],
    rehypePlugins: [[explanations, { version }]],
  },
})

export default withMDX(nextConfig)
