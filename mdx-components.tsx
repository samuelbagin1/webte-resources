import type { MDXComponents } from "mdx/types"

import { mdxComponents } from "@/components/mdx"

/** Globálne MDX komponenty (viď `components/mdx`); komponenty z volajúceho majú prednosť. */
export function useMDXComponents(components: MDXComponents): MDXComponents {
  return { ...mdxComponents, ...components }
}
