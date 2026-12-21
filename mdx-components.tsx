import type { MDXComponents } from "mdx/types"

/** Globálne MDX komponenty. Zatiaľ bez prepisov, pridajú sa vo F1. */
export function useMDXComponents(components: MDXComponents): MDXComponents {
  return { ...components }
}
